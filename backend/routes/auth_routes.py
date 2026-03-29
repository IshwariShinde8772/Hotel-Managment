from fastapi import APIRouter, HTTPException, Request
from models import LoginRequest, CustomerRegister
from auth import hash_password, verify_password, create_token
from datetime import datetime, timezone

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
async def login(body: LoginRequest, request: Request):
    db = request.app.state.db
    email = body.email.lower().strip()
    password = body.password

    # Check admin
    admin = await db.admins.find_one({"email": email})
    if admin and verify_password(password, admin.get("pass", "")):
        token = create_token({"id": str(admin["_id"]), "role": "admin", "name": "Admin", "email": email})
        return {"success": True, "token": token, "user": {"id": str(admin["_id"]), "role": "admin", "name": "Admin", "email": email}}

    # Check staff
    staff = await db.staff.find_one({"email": email, "is_active": True})
    if staff and verify_password(password, staff.get("pass", "")):
        token = create_token({"id": str(staff["_id"]), "role": staff["role"], "name": staff["name"], "email": email})
        return {"success": True, "token": token, "user": {"id": str(staff["_id"]), "role": staff["role"], "name": staff["name"], "email": email}}

    # Check customer
    customer = await db.customers.find_one({"email": email, "is_deleted": {"$ne": True}})
    if customer and verify_password(password, customer.get("pass", "")):
        token = create_token({"id": str(customer["_id"]), "role": "customer", "name": customer.get("name", ""), "email": email})
        return {"success": True, "token": token, "user": {"id": str(customer["_id"]), "role": "customer", "name": customer.get("name", ""), "email": email, "phone": customer.get("phone_no", "")}}

    raise HTTPException(status_code=401, detail="Invalid email or password")


@router.post("/register")
async def register(body: CustomerRegister, request: Request):
    db = request.app.state.db
    email = body.email.lower().strip()

    existing = await db.customers.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    existing_phone = await db.customers.find_one({"phone_no": body.phone_no})
    if existing_phone:
        raise HTTPException(status_code=409, detail="Phone number already registered")

    doc = {
        "name": body.name,
        "email": email,
        "phone_no": body.phone_no,
        "pass": hash_password(body.password),
        "otp_verified": False,
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.customers.insert_one(doc)
    cid = str(result.inserted_id)
    token = create_token({"id": cid, "role": "customer", "name": body.name, "email": email})
    return {"success": True, "token": token, "user": {"id": cid, "role": "customer", "name": body.name, "email": email, "phone": body.phone_no}}


@router.get("/me")
async def get_me(request: Request):
    from auth import get_current_user
    from fastapi import Depends
    # This is handled differently - see protected routes
    return {"success": True}
