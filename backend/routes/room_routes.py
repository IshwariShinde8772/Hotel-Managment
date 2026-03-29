from fastapi import APIRouter, HTTPException, Request, Query, Depends
from models import RoomCreate, RoomUpdate
from auth import require_roles, optional_user
from datetime import datetime, timezone
from bson import ObjectId
from typing import Optional

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


def effective_price(room: dict, check_in_str: Optional[str] = None) -> float:
    base = float(room.get("base_price", 0))
    seasonal = room.get("seasonal_price")
    if not seasonal or not check_in_str:
        return base
    try:
        ci = datetime.fromisoformat(check_in_str.replace("Z", "+00:00"))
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


async def check_availability(db, room_id: str, room: dict, check_in: str, check_out: str) -> bool:
    conflict = await db.bookings.count_documents({
        "room_id": room_id,
        "status": {"$in": ["confirmed", "checked_in"]},
        "$nor": [
            {"check_out": {"$lte": check_in}},
            {"check_in": {"$gte": check_out}}
        ]
    })
    return conflict < room.get("total_units", 1)


@router.get("")
async def list_rooms(
    request: Request,
    category: Optional[str] = None,
    check_in: Optional[str] = None,
    check_out: Optional[str] = None,
    guests: Optional[int] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    page: int = 1,
    limit: int = 20
):
    db = request.app.state.db
    query = {"is_active": True}
    if category:
        query["category"] = category
    if guests:
        query["capacity"] = {"$gte": guests}
    if min_price or max_price:
        price_q = {}
        if min_price:
            price_q["$gte"] = min_price
        if max_price:
            price_q["$lte"] = max_price
        query["base_price"] = price_q

    skip = (page - 1) * limit
    cursor = db.rooms.find(query, {"pass": 0}).skip(skip).limit(limit)
    rooms = []
    async for room in cursor:
        room["_id"] = str(room["_id"])
        # Check availability if dates provided
        if check_in and check_out:
            avail = await check_availability(db, room["_id"], room, check_in, check_out)
            room["is_available"] = avail
            room["effective_price"] = effective_price(room, check_in)
        else:
            room["is_available"] = room.get("status") == "available"
            room["effective_price"] = float(room.get("base_price", 0))
        rooms.append(room)

    total = await db.rooms.count_documents(query)
    return {"success": True, "data": rooms, "total": total, "page": page, "limit": limit}


@router.get("/{room_id}")
async def get_room(room_id: str, request: Request, check_in: Optional[str] = None, check_out: Optional[str] = None):
    db = request.app.state.db
    try:
        room = await db.rooms.find_one({"_id": ObjectId(room_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid room ID")
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    room["_id"] = str(room["_id"])
    if check_in and check_out:
        room["is_available"] = await check_availability(db, room_id, room, check_in, check_out)
        room["effective_price"] = effective_price(room, check_in)
    else:
        room["is_available"] = room.get("status") == "available"
        room["effective_price"] = float(room.get("base_price", 0))
    return {"success": True, "data": room}


@router.post("")
async def create_room(body: RoomCreate, request: Request, user=Depends(require_roles("admin", "receptionist"))):
    db = request.app.state.db
    existing = await db.rooms.find_one({"room_number": body.room_number})
    if existing:
        raise HTTPException(status_code=409, detail="Room number already exists")
    doc = body.model_dump()
    doc["status"] = "available"
    doc["is_active"] = True
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.rooms.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return {"success": True, "data": doc}


@router.put("/{room_id}")
async def update_room(room_id: str, body: RoomUpdate, request: Request, user=Depends(require_roles("admin", "receptionist"))):
    db = request.app.state.db
    try:
        oid = ObjectId(room_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid room ID")
    update_data = body.model_dump(exclude_none=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    result = await db.rooms.update_one({"_id": oid}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"success": True, "message": "Room updated"}


@router.delete("/{room_id}")
async def delete_room(room_id: str, request: Request, user=Depends(require_roles("admin"))):
    db = request.app.state.db
    try:
        oid = ObjectId(room_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid room ID")
    result = await db.rooms.update_one({"_id": oid}, {"$set": {"is_active": False}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"success": True, "message": "Room deactivated"}


@router.get("/{room_id}/availability")
async def get_availability(room_id: str, request: Request):
    """Returns booked date ranges for a room (for calendar)"""
    db = request.app.state.db
    try:
        oid = ObjectId(room_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid room ID")
    cursor = db.bookings.find(
        {"room_id": room_id, "status": {"$in": ["confirmed", "checked_in"]}},
        {"check_in": 1, "check_out": 1}
    )
    booked = []
    async for b in cursor:
        booked.append({"check_in": b["check_in"], "check_out": b["check_out"]})
    return {"success": True, "data": booked}
