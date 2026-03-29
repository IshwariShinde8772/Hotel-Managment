from fastapi import APIRouter, HTTPException, Request, Depends
from models import MaintenanceCreate, FeedbackCreate, EnquiryCreate, TaskCreate
from auth import require_roles, get_current_user
from datetime import datetime, timezone
from bson import ObjectId
from typing import Optional

router = APIRouter(prefix="/api/staff", tags=["staff"])


# ---- Maintenance (reported by staff/receptionist) ----
@router.post("/maintenance")
async def report_maintenance(body: MaintenanceCreate, request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    if user["role"] not in ["receptionist", "housekeeping", "admin", "manager", "customer"]:
        raise HTTPException(status_code=403, detail="Not allowed")

    room = None
    if body.room_number:
        room = await db.rooms.find_one({"room_number": body.room_number})

    doc = {
        "room_id": str(room["_id"]) if room else None,
        "room_number": body.room_number,
        "reported_by": user["id"],
        "reported_by_name": user.get("name", ""),
        "title": body.title,
        "description": body.description,
        "priority": body.priority,
        "status": "open",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.maintenance_logs.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"success": True, "data": doc}


# ---- Feedback (public + customer) ----
@router.post("/feedback")
async def submit_feedback(body: FeedbackCreate, request: Request):
    db = request.app.state.db
    doc = {
        "cust_name": body.cust_name,
        "rating": body.rating,
        "title": body.title,
        "comment": body.comment,
        "location": body.location,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    if body.booking_id:
        doc["booking_id"] = body.booking_id
    result = await db.feedback.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"success": True, "data": doc, "message": "Feedback submitted"}


@router.get("/feedback/published")
async def published_feedback(request: Request):
    db = request.app.state.db
    feedback = await db.feedback.find({"status": "published"}).sort("created_at", -1).limit(10).to_list(10)
    for f in feedback:
        f["_id"] = str(f["_id"])
    return {"success": True, "data": feedback}


# ---- Enquiries (public) ----
@router.post("/enquiries")
async def submit_enquiry(body: EnquiryCreate, request: Request):
    db = request.app.state.db
    doc = body.model_dump()
    doc["is_responded"] = False
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.enquiries.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"success": True, "data": doc, "message": "Enquiry submitted"}


# ---- Tasks (worker) ----
@router.get("/tasks/my")
async def my_tasks(request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    tasks = await db.tasks.find({"staff_id": user["id"]}).sort("created_at", -1).to_list(100)
    for t in tasks:
        t["_id"] = str(t["_id"])
    return {"success": True, "data": tasks}


@router.post("/tasks")
async def create_task(body: TaskCreate, request: Request, user=Depends(require_roles("admin", "receptionist", "manager"))):
    db = request.app.state.db
    staff = await db.staff.find_one({"_id": ObjectId(body.staff_id)})
    doc = body.model_dump()
    doc["staff_name"] = staff.get("name", "") if staff else ""
    doc["status"] = "pending"
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.tasks.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"success": True, "data": doc}


@router.get("/tasks")
async def list_tasks(request: Request, user=Depends(require_roles("admin", "receptionist", "manager"))):
    db = request.app.state.db
    tasks = await db.tasks.find({}).sort("created_at", -1).to_list(200)
    for t in tasks:
        t["_id"] = str(t["_id"])
    return {"success": True, "data": tasks}


@router.put("/tasks/{task_id}")
async def update_task(task_id: str, request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    body = await request.json()
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    update_data = {}
    if "status" in body:
        update_data["status"] = body["status"]
        if body["status"] == "done":
            update_data["completed_at"] = datetime.now(timezone.utc).isoformat()
    await db.tasks.update_one({"_id": oid}, {"$set": update_data})
    return {"success": True, "message": "Task updated"}


# ---- Customer profile ----
@router.get("/customer/profile")
async def customer_profile(request: Request, user=Depends(require_roles("customer"))):
    db = request.app.state.db
    customer = await db.customers.find_one({"_id": ObjectId(user["id"])}, {"pass": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    customer["_id"] = str(customer["_id"])
    return {"success": True, "data": customer}


@router.put("/customer/profile")
async def update_customer_profile(request: Request, user=Depends(require_roles("customer"))):
    db = request.app.state.db
    body = await request.json()
    allowed = ["name", "email", "avatar_url"]
    update_data = {k: v for k, v in body.items() if k in allowed}
    await db.customers.update_one({"_id": ObjectId(user["id"])}, {"$set": update_data})
    return {"success": True, "message": "Profile updated"}
