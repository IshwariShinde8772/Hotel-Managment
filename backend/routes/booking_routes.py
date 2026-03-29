from fastapi import APIRouter, HTTPException, Request, Depends, Query
from models import BookingCreate, WalkInBooking
from auth import require_roles, get_current_user
from datetime import datetime, timezone
from bson import ObjectId
from typing import Optional
import random, string

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


def calc_nights(check_in: str, check_out: str) -> int:
    try:
        ci = datetime.fromisoformat(check_in.replace("Z", "+00:00"))
        co = datetime.fromisoformat(check_out.replace("Z", "+00:00"))
        return max(1, (co - ci).days)
    except Exception:
        return 1


async def get_settings(db):
    settings = await db.hotel_settings.find_one({})
    if not settings:
        return {"gst_percent": 12.0, "hotel_name": "Panchavati Hotel, Nashik"}
    return settings


async def effective_price_for_booking(room: dict, check_in: str) -> float:
    base = float(room.get("base_price", 0))
    seasonal = room.get("seasonal_price")
    if not seasonal:
        return base
    try:
        ci = datetime.fromisoformat(check_in.replace("Z", "+00:00"))
        ds = room.get("discount_start")
        de = room.get("discount_end")
        if ds and de:
            d_start = datetime.fromisoformat(ds.replace("Z", "+00:00"))
            d_end = datetime.fromisoformat(de.replace("Z", "+00:00"))
            if d_start <= ci <= d_end:
                return float(seasonal)
    except Exception:
        pass
    return base


async def check_avail(db, room_id: str, room: dict, check_in: str, check_out: str) -> bool:
    conflict = await db.bookings.count_documents({
        "room_id": room_id,
        "status": {"$in": ["confirmed", "checked_in"]},
        "$nor": [
            {"check_out": {"$lte": check_in}},
            {"check_in": {"$gte": check_out}}
        ]
    })
    return conflict < room.get("total_units", 1)


async def generate_bill_number(db) -> str:
    year = datetime.now(timezone.utc).year
    count = await db.bills.count_documents({})
    return f"BILL-{year}-{str(count + 1).zfill(5)}"


@router.post("")
async def create_booking(body: BookingCreate, request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    if user["role"] not in ["customer", "receptionist", "admin"]:
        raise HTTPException(status_code=403, detail="Not allowed")

    try:
        room = await db.rooms.find_one({"_id": ObjectId(body.room_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid room ID")
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if not room.get("is_active"):
        raise HTTPException(status_code=400, detail="Room is not available")

    nights = calc_nights(body.check_in, body.check_out)
    if nights < 1:
        raise HTTPException(status_code=400, detail="Check-out must be after check-in")

    room_id = str(room["_id"])
    avail = await check_avail(db, room_id, room, body.check_in, body.check_out)
    if not avail:
        raise HTTPException(status_code=409, detail="Room not available for selected dates")

    fare_per_night = await effective_price_for_booking(room, body.check_in)
    settings = await get_settings(db)
    total_fare = fare_per_night * nights
    gst_percent = float(settings.get("gst_percent", 12))
    gst_amount = round(total_fare * gst_percent / 100, 2)
    total_amount = round(total_fare + gst_amount, 2)

    # Get customer info
    customer = None
    if user["role"] == "customer":
        customer = await db.customers.find_one({"_id": ObjectId(user["id"])})

    doc = {
        "customer_id": user["id"],
        "room_id": room_id,
        "check_in": body.check_in,
        "check_out": body.check_out,
        "nights": nights,
        "guests": body.guests,
        "fare_per_night": fare_per_night,
        "total_fare": total_fare,
        "gst_percent": gst_percent,
        "gst_amount": gst_amount,
        "total_amount": total_amount,
        "special_requests": body.special_requests,
        "payment_method": body.payment_method or "online",
        "payment_status": "pending",
        "status": "pending",
        "booked_by": user["role"],
        "customer_name": customer.get("name", user.get("name", "")) if customer else user.get("name", ""),
        "customer_phone": customer.get("phone_no", "") if customer else "",
        "room_number": room.get("room_number", ""),
        "room_category": room.get("category", ""),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.bookings.insert_one(doc)
    doc["_id"] = str(result.inserted_id)

    # Mock Razorpay order ID
    mock_order_id = "order_" + "".join(random.choices(string.ascii_letters + string.digits, k=16))

    return {
        "success": True,
        "data": doc,
        "razorpayOrderId": mock_order_id,
        "amount": total_amount,
        "message": "Booking created"
    }


@router.post("/verify-payment")
async def verify_payment(request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    body = await request.json()
    booking_id = body.get("booking_id")
    payment_id = body.get("razorpay_payment_id", "pay_mock_" + "".join(random.choices(string.ascii_letters + string.digits, k=16)))

    if not booking_id:
        raise HTTPException(status_code=400, detail="Booking ID required")
    try:
        oid = ObjectId(booking_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid booking ID")

    await db.bookings.update_one(
        {"_id": oid},
        {"$set": {"status": "confirmed", "payment_status": "paid", "razorpay_payment_id": payment_id}}
    )
    return {"success": True, "message": "Payment confirmed"}


@router.post("/walkin")
async def walk_in_booking(body: WalkInBooking, request: Request, user=Depends(require_roles("receptionist", "admin"))):
    db = request.app.state.db
    try:
        room = await db.rooms.find_one({"_id": ObjectId(body.room_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid room ID")
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    nights = calc_nights(body.check_in, body.check_out)
    room_id = str(room["_id"])
    avail = await check_avail(db, room_id, room, body.check_in, body.check_out)
    if not avail:
        raise HTTPException(status_code=409, detail="Room not available")

    fare_per_night = float(room.get("base_price", 0))
    settings = await get_settings(db)
    total_fare = fare_per_night * nights
    gst_percent = float(settings.get("gst_percent", 12))
    gst_amount = round(total_fare * gst_percent / 100, 2)
    total_amount = round(total_fare + gst_amount, 2)

    # Find or create customer by phone
    customer = await db.customers.find_one({"phone_no": body.customer_phone})
    if not customer:
        cust_doc = {
            "name": body.customer_name,
            "phone_no": body.customer_phone,
            "is_deleted": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        cust_result = await db.customers.insert_one(cust_doc)
        customer_id = str(cust_result.inserted_id)
    else:
        customer_id = str(customer["_id"])

    doc = {
        "customer_id": customer_id,
        "room_id": room_id,
        "check_in": body.check_in,
        "check_out": body.check_out,
        "nights": nights,
        "guests": body.guests,
        "fare_per_night": fare_per_night,
        "total_fare": total_fare,
        "gst_percent": gst_percent,
        "gst_amount": gst_amount,
        "total_amount": total_amount,
        "special_requests": body.special_requests,
        "payment_method": body.payment_method,
        "payment_status": "paid",
        "status": "confirmed",
        "booked_by": "receptionist",
        "customer_name": body.customer_name,
        "customer_phone": body.customer_phone,
        "room_number": room.get("room_number", ""),
        "room_category": room.get("category", ""),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.bookings.insert_one(doc)
    booking_id = str(result.inserted_id)
    doc["_id"] = booking_id

    # Auto-generate bill
    bill_num = await generate_bill_number(db)
    settings = await get_settings(db)
    bill_doc = {
        "booking_id": booking_id,
        "bill_number": bill_num,
        "cust_name": body.customer_name,
        "cust_phone": body.customer_phone,
        "room_number": room.get("room_number", ""),
        "category": room.get("category", ""),
        "check_in": body.check_in,
        "check_out": body.check_out,
        "nights": nights,
        "fare_per_night": fare_per_night,
        "total_fare": total_fare,
        "gst_percent": gst_percent,
        "gst_amount": gst_amount,
        "total_amount": total_amount,
        "hotel_name": settings.get("hotel_name", "Panchavati Hotel, Nashik"),
        "hotel_address": settings.get("address", ""),
        "hotel_phone": settings.get("phone", ""),
        "generated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.bills.insert_one(bill_doc)

    return {"success": True, "data": doc, "bill_number": bill_num, "message": "Walk-in booking created"}


@router.get("/my")
async def my_bookings(request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    cursor = db.bookings.find({"customer_id": user["id"]}).sort("created_at", -1)
    bookings = []
    async for b in cursor:
        b["_id"] = str(b["_id"])
        bookings.append(b)
    return {"success": True, "data": bookings}


@router.get("")
async def list_bookings(
    request: Request,
    user=Depends(require_roles("admin", "receptionist", "manager")),
    status: Optional[str] = None,
    date: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 20
):
    db = request.app.state.db
    query = {}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"customer_name": {"$regex": search, "$options": "i"}},
            {"customer_phone": {"$regex": search, "$options": "i"}},
            {"room_number": {"$regex": search, "$options": "i"}}
        ]
    if date:
        query["check_in"] = {"$regex": f"^{date}"}

    skip = (page - 1) * limit
    cursor = db.bookings.find(query).sort("created_at", -1).skip(skip).limit(limit)
    bookings = []
    async for b in cursor:
        b["_id"] = str(b["_id"])
        bookings.append(b)
    total = await db.bookings.count_documents(query)
    return {"success": True, "data": bookings, "total": total, "page": page, "limit": limit}


@router.get("/today")
async def today_bookings(request: Request, user=Depends(require_roles("admin", "receptionist", "manager"))):
    db = request.app.state.db
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    checkins = await db.bookings.count_documents({"check_in": {"$regex": f"^{today}"}, "status": {"$in": ["confirmed", "checked_in"]}})
    checkouts = await db.bookings.count_documents({"check_out": {"$regex": f"^{today}"}, "status": "checked_in"})
    occupied = await db.bookings.count_documents({"status": "checked_in"})
    return {"success": True, "data": {"checkins": checkins, "checkouts": checkouts, "occupied": occupied}}


@router.get("/{booking_id}")
async def get_booking(booking_id: str, request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    try:
        b = await db.bookings.find_one({"_id": ObjectId(booking_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid booking ID")
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found")
    b["_id"] = str(b["_id"])
    return {"success": True, "data": b}


@router.put("/{booking_id}/checkin")
async def check_in(booking_id: str, request: Request, user=Depends(require_roles("receptionist", "admin", "manager"))):
    db = request.app.state.db
    try:
        oid = ObjectId(booking_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    booking = await db.bookings.find_one({"_id": oid})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking["status"] != "confirmed":
        raise HTTPException(status_code=400, detail="Booking must be confirmed before check-in")
    await db.bookings.update_one({"_id": oid}, {"$set": {"status": "checked_in"}})
    if booking.get("room_id"):
        try:
            await db.rooms.update_one({"_id": ObjectId(booking["room_id"])}, {"$set": {"status": "occupied"}})
        except Exception:
            pass
    return {"success": True, "message": "Checked in"}


@router.put("/{booking_id}/checkout")
async def check_out(booking_id: str, request: Request, user=Depends(require_roles("receptionist", "admin", "manager"))):
    db = request.app.state.db
    try:
        oid = ObjectId(booking_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    booking = await db.bookings.find_one({"_id": oid})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking["status"] != "checked_in":
        raise HTTPException(status_code=400, detail="Booking must be checked in")
    await db.bookings.update_one({"_id": oid}, {"$set": {"status": "checked_out"}})
    if booking.get("room_id"):
        try:
            await db.rooms.update_one({"_id": ObjectId(booking["room_id"])}, {"$set": {"status": "cleaning"}})
        except Exception:
            pass

    # Auto-generate bill if not exists
    existing_bill = await db.bills.find_one({"booking_id": booking_id})
    if not existing_bill:
        bill_num = await generate_bill_number(db)
        settings = await get_settings(db)
        bill_doc = {
            "booking_id": booking_id,
            "bill_number": bill_num,
            "cust_name": booking.get("customer_name", "Guest"),
            "cust_phone": booking.get("customer_phone", ""),
            "room_number": booking.get("room_number", ""),
            "category": booking.get("room_category", ""),
            "check_in": booking.get("check_in", ""),
            "check_out": booking.get("check_out", ""),
            "nights": booking.get("nights", 1),
            "fare_per_night": booking.get("fare_per_night", 0),
            "total_fare": booking.get("total_fare", 0),
            "gst_percent": booking.get("gst_percent", 12),
            "gst_amount": booking.get("gst_amount", 0),
            "total_amount": booking.get("total_amount", 0),
            "hotel_name": settings.get("hotel_name", "Panchavati Hotel, Nashik"),
            "hotel_address": settings.get("address", ""),
            "hotel_phone": settings.get("phone", ""),
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.bills.insert_one(bill_doc)
    return {"success": True, "message": "Checked out"}


@router.put("/{booking_id}/cancel")
async def cancel_booking(booking_id: str, request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    try:
        oid = ObjectId(booking_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    booking = await db.bookings.find_one({"_id": oid})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking["status"] in ["checked_in", "checked_out"]:
        raise HTTPException(status_code=400, detail="Cannot cancel active/completed booking")
    await db.bookings.update_one({"_id": oid}, {"$set": {"status": "cancelled"}})
    return {"success": True, "message": "Booking cancelled"}


@router.get("/{booking_id}/bill")
async def get_bill(booking_id: str, request: Request, user=Depends(get_current_user)):
    db = request.app.state.db
    bill = await db.bills.find_one({"booking_id": booking_id})
    if not bill:
        # Try to generate
        booking = await db.bookings.find_one({"_id": ObjectId(booking_id)})
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        bill_num = await generate_bill_number(db)
        settings = await get_settings(db)
        bill = {
            "booking_id": booking_id,
            "bill_number": bill_num,
            "cust_name": booking.get("customer_name", "Guest"),
            "cust_phone": booking.get("customer_phone", ""),
            "room_number": booking.get("room_number", ""),
            "category": booking.get("room_category", ""),
            "check_in": booking.get("check_in", ""),
            "check_out": booking.get("check_out", ""),
            "nights": booking.get("nights", 1),
            "fare_per_night": booking.get("fare_per_night", 0),
            "total_fare": booking.get("total_fare", 0),
            "gst_percent": booking.get("gst_percent", 12),
            "gst_amount": booking.get("gst_amount", 0),
            "total_amount": booking.get("total_amount", 0),
            "hotel_name": settings.get("hotel_name", "Panchavati Hotel, Nashik"),
            "hotel_address": settings.get("address", ""),
            "hotel_phone": settings.get("phone", ""),
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.bills.insert_one(bill)
    bill["_id"] = str(bill["_id"])
    return {"success": True, "data": bill}
