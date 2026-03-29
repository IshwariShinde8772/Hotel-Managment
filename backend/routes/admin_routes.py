from fastapi import APIRouter, HTTPException, Request, Depends
from models import StaffCreate, StaffUpdate, InventoryCreate, InventoryUpdate, RoomCreate, RoomUpdate
from auth import require_roles, hash_password
from datetime import datetime, timezone
from bson import ObjectId
from typing import Optional

router = APIRouter(prefix="/api/admin", tags=["admin"])

admin_or_manager = require_roles("admin", "manager")


@router.get("/dashboard")
async def dashboard(request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    total_bookings = await db.bookings.count_documents({})
    confirmed = await db.bookings.count_documents({"status": "confirmed"})
    checked_in = await db.bookings.count_documents({"status": "checked_in"})
    cancelled = await db.bookings.count_documents({"status": "cancelled"})
    total_rooms = await db.rooms.count_documents({"is_active": True})
    active_staff = await db.staff.count_documents({"is_active": True})
    pending_maintenance = await db.maintenance_logs.count_documents({"status": {"$ne": "resolved"}})
    new_enquiries = await db.enquiries.count_documents({"is_responded": False})
    pending_feedback = await db.feedback.count_documents({"status": "pending"})

    # Revenue
    pipeline = [
        {"$match": {"payment_status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$total_amount"}, "gst": {"$sum": "$gst_amount"}}}
    ]
    rev = await db.bookings.aggregate(pipeline).to_list(1)
    total_revenue = rev[0]["total"] if rev else 0
    total_gst = rev[0]["gst"] if rev else 0

    # Monthly revenue last 12 months
    monthly_pipeline = [
        {"$match": {"payment_status": "paid"}},
        {"$group": {
            "_id": {"$substr": ["$created_at", 0, 7]},
            "revenue": {"$sum": "$total_amount"},
            "bookings": {"$sum": 1}
        }},
        {"$sort": {"_id": 1}},
        {"$limit": 12}
    ]
    monthly = await db.bookings.aggregate(monthly_pipeline).to_list(12)

    # Low inventory
    low_inventory = await db.inventory.find(
        {"$expr": {"$lte": ["$quantity", "$reorder_level"]}},
        {"item_name": 1, "quantity": 1, "reorder_level": 1, "category": 1}
    ).to_list(10)
    for i in low_inventory:
        i["_id"] = str(i["_id"])

    # Recent bookings
    recent = await db.bookings.find({}).sort("created_at", -1).limit(10).to_list(10)
    for b in recent:
        b["_id"] = str(b["_id"])

    occupancy_rate = round((checked_in / total_rooms * 100) if total_rooms else 0, 1)

    return {
        "success": True,
        "data": {
            "total_bookings": total_bookings,
            "confirmed": confirmed,
            "checked_in": checked_in,
            "cancelled": cancelled,
            "total_rooms": total_rooms,
            "active_staff": active_staff,
            "pending_maintenance": pending_maintenance,
            "new_enquiries": new_enquiries,
            "pending_feedback": pending_feedback,
            "total_revenue": total_revenue,
            "total_gst": total_gst,
            "occupancy_rate": occupancy_rate,
            "monthly_revenue": monthly,
            "low_inventory": low_inventory,
            "recent_bookings": recent
        }
    }


# ---- Staff ----
@router.get("/staff")
async def list_staff(request: Request, user=Depends(admin_or_manager), role: Optional[str] = None):
    db = request.app.state.db
    query = {}
    if role:
        query["role"] = role
    staff = await db.staff.find(query, {"pass": 0}).to_list(200)
    for s in staff:
        s["_id"] = str(s["_id"])
    return {"success": True, "data": staff}


@router.post("/staff")
async def create_staff(body: StaffCreate, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    existing = await db.staff.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(status_code=409, detail="Email already exists")
    doc = {
        "name": body.name,
        "email": body.email.lower(),
        "phone": body.phone,
        "role": body.role,
        "pass": hash_password(body.password),
        "is_active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.staff.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    doc.pop("pass")
    return {"success": True, "data": doc}


@router.put("/staff/{staff_id}")
async def update_staff(staff_id: str, body: StaffUpdate, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    try:
        oid = ObjectId(staff_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    update_data = body.model_dump(exclude_none=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No data")
    await db.staff.update_one({"_id": oid}, {"$set": update_data})
    return {"success": True, "message": "Staff updated"}


@router.delete("/staff/{staff_id}")
async def delete_staff(staff_id: str, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    try:
        oid = ObjectId(staff_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    await db.staff.update_one({"_id": oid}, {"$set": {"is_active": False}})
    return {"success": True, "message": "Staff deactivated"}


# ---- Inventory ----
@router.get("/inventory")
async def list_inventory(request: Request, user=Depends(require_roles("admin", "receptionist", "manager")), category: Optional[str] = None):
    db = request.app.state.db
    query = {}
    if category:
        query["category"] = category
    items = await db.inventory.find(query).to_list(500)
    for i in items:
        i["_id"] = str(i["_id"])
    return {"success": True, "data": items}


@router.post("/inventory")
async def add_inventory(body: InventoryCreate, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    doc = body.model_dump()
    doc["last_updated"] = datetime.now(timezone.utc).isoformat()
    doc["updated_by"] = user["id"]
    result = await db.inventory.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"success": True, "data": doc}


@router.put("/inventory/{item_id}")
async def update_inventory(item_id: str, body: InventoryUpdate, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    try:
        oid = ObjectId(item_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    update_data = body.model_dump(exclude_none=True)
    update_data["last_updated"] = datetime.now(timezone.utc).isoformat()
    await db.inventory.update_one({"_id": oid}, {"$set": update_data})
    return {"success": True, "message": "Inventory updated"}


@router.delete("/inventory/{item_id}")
async def delete_inventory(item_id: str, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    try:
        oid = ObjectId(item_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    await db.inventory.delete_one({"_id": oid})
    return {"success": True, "message": "Item deleted"}


# ---- Maintenance ----
@router.get("/maintenance")
async def list_maintenance(request: Request, user=Depends(require_roles("admin", "receptionist", "manager")), status: Optional[str] = None):
    db = request.app.state.db
    query = {}
    if status:
        query["status"] = status
    logs = await db.maintenance_logs.find(query).sort("created_at", -1).to_list(200)
    for l in logs:
        l["_id"] = str(l["_id"])
    return {"success": True, "data": logs}


@router.put("/maintenance/{log_id}")
async def update_maintenance(log_id: str, request: Request, user=Depends(require_roles("admin", "receptionist", "manager"))):
    db = request.app.state.db
    body = await request.json()
    try:
        oid = ObjectId(log_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    update_data = {}
    if "status" in body:
        update_data["status"] = body["status"]
    if "assigned_to" in body:
        update_data["assigned_to"] = body["assigned_to"]
        staff = await db.staff.find_one({"_id": ObjectId(body["assigned_to"])})
        if staff:
            update_data["assigned_to_name"] = staff.get("name", "")
    if body.get("status") == "resolved":
        update_data["resolved_at"] = datetime.now(timezone.utc).isoformat()
    await db.maintenance_logs.update_one({"_id": oid}, {"$set": update_data})
    return {"success": True, "message": "Maintenance updated"}


# ---- Feedback ----
@router.get("/feedback")
async def list_feedback(request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    feedback = await db.feedback.find({}).sort("created_at", -1).to_list(200)
    for f in feedback:
        f["_id"] = str(f["_id"])
    return {"success": True, "data": feedback}


@router.put("/feedback/{fb_id}")
async def update_feedback(fb_id: str, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    body = await request.json()
    try:
        oid = ObjectId(fb_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    update_data = {}
    if "status" in body:
        update_data["status"] = body["status"]
    await db.feedback.update_one({"_id": oid}, {"$set": update_data})
    return {"success": True, "message": "Feedback updated"}


@router.delete("/feedback/{fb_id}")
async def delete_feedback(fb_id: str, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    try:
        oid = ObjectId(fb_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    await db.feedback.delete_one({"_id": oid})
    return {"success": True, "message": "Feedback deleted"}


# ---- Enquiries ----
@router.get("/enquiries")
async def list_enquiries(request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    enquiries = await db.enquiries.find({}).sort("created_at", -1).to_list(200)
    for e in enquiries:
        e["_id"] = str(e["_id"])
    return {"success": True, "data": enquiries}


@router.put("/enquiries/{enq_id}")
async def update_enquiry(enq_id: str, request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    body = await request.json()
    try:
        oid = ObjectId(enq_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    update_data = {"is_responded": True}
    if "response" in body:
        update_data["response"] = body["response"]
    await db.enquiries.update_one({"_id": oid}, {"$set": update_data})
    return {"success": True, "message": "Enquiry updated"}


# ---- Customers ----
@router.get("/customers")
async def list_customers(request: Request, user=Depends(admin_or_manager), page: int = 1, limit: int = 20):
    db = request.app.state.db
    skip = (page - 1) * limit
    customers = await db.customers.find({"is_deleted": {"$ne": True}}, {"pass": 0}).skip(skip).limit(limit).to_list(limit)
    for c in customers:
        c["_id"] = str(c["_id"])
        cid = c["_id"]
        c["total_bookings"] = await db.bookings.count_documents({"customer_id": cid})
        rev = await db.bookings.aggregate([
            {"$match": {"customer_id": cid, "payment_status": "paid"}},
            {"$group": {"_id": None, "total": {"$sum": "$total_amount"}}}
        ]).to_list(1)
        c["total_spent"] = rev[0]["total"] if rev else 0
    total = await db.customers.count_documents({"is_deleted": {"$ne": True}})
    return {"success": True, "data": customers, "total": total, "page": page, "limit": limit}


# ---- Reports ----
@router.get("/reports")
async def reports(request: Request, user=Depends(admin_or_manager), month: Optional[str] = None):
    db = request.app.state.db
    match = {"payment_status": "paid"}
    if month:
        match["created_at"] = {"$regex": f"^{month}"}

    pipeline = [
        {"$match": match},
        {"$group": {
            "_id": None,
            "total_bookings": {"$sum": 1},
            "total_revenue": {"$sum": "$total_amount"},
            "gst_collected": {"$sum": "$gst_amount"},
            "total_customers": {"$addToSet": "$customer_id"}
        }}
    ]
    result = await db.bookings.aggregate(pipeline).to_list(1)
    stats = result[0] if result else {}
    if stats.get("total_customers"):
        stats["total_customers"] = len(stats["total_customers"])

    # Monthly breakdown
    monthly = await db.bookings.aggregate([
        {"$match": {"payment_status": "paid"}},
        {"$group": {
            "_id": {"$substr": ["$created_at", 0, 7]},
            "revenue": {"$sum": "$total_amount"},
            "bookings": {"$sum": 1},
            "gst": {"$sum": "$gst_amount"}
        }},
        {"$sort": {"_id": 1}},
        {"$limit": 12}
    ]).to_list(12)

    cancelled = await db.bookings.count_documents({"status": "cancelled"})
    checked_in = await db.bookings.count_documents({"status": "checked_in"})

    return {
        "success": True,
        "data": {
            "total_bookings": stats.get("total_bookings", 0),
            "total_revenue": stats.get("total_revenue", 0),
            "gst_collected": stats.get("gst_collected", 0),
            "total_customers": stats.get("total_customers", 0),
            "cancelled": cancelled,
            "occupied_rooms": checked_in,
            "monthly": monthly
        }
    }


# ---- Settings ----
@router.get("/settings")
async def get_settings(request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    settings = await db.hotel_settings.find_one({})
    if not settings:
        settings = {
            "hotel_name": "Panchavati Hotel, Nashik",
            "gst_percent": 12.0,
            "address": "",
            "phone": "",
            "email": ""
        }
    else:
        settings["_id"] = str(settings["_id"])
    return {"success": True, "data": settings}


@router.put("/settings")
async def update_settings(request: Request, user=Depends(admin_or_manager)):
    db = request.app.state.db
    body = await request.json()
    allowed = ["hotel_name", "gst_percent", "address", "phone", "email", "logo_url"]
    update_data = {k: v for k, v in body.items() if k in allowed}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.hotel_settings.update_one({}, {"$set": update_data}, upsert=True)
    return {"success": True, "message": "Settings updated"}
