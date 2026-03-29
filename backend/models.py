from bson import ObjectId
from pydantic import BaseModel, Field, BeforeValidator, ConfigDict
from typing import Annotated, Optional, List, Any
from datetime import datetime, timezone

# PyObjectId: coerces ObjectId → str
PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else str(v) if v else v)]

class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)
    id: Optional[str] = Field(None, alias="_id")

    @classmethod
    def from_mongo(cls, doc: dict):
        if not doc:
            return None
        d = dict(doc)
        if "_id" in d:
            d["_id"] = str(d["_id"])
        return cls(**d)

    def to_mongo(self) -> dict:
        d = self.model_dump(exclude={"id"}, by_alias=False, exclude_none=True)
        return d


# ---- Hotel Settings ----
class HotelSettings(BaseModel):
    hotel_name: str = "Panchavati Hotel, Nashik"
    logo_url: Optional[str] = None
    gst_percent: float = 12.0
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    updated_at: Optional[str] = None


# ---- Room ----
class Room(BaseDocument):
    room_number: str
    category: str  # Standard | Deluxe | Suite | Family | Presidential
    description: Optional[str] = None
    base_price: float
    seasonal_price: Optional[float] = None
    discount_pct: Optional[float] = None
    discount_start: Optional[str] = None
    discount_end: Optional[str] = None
    total_units: int = 1
    capacity: int
    amenities: List[str] = []
    images: List[str] = []
    floor: Optional[int] = None
    is_active: bool = True
    status: str = "available"
    created_at: Optional[str] = None

class RoomCreate(BaseModel):
    room_number: str
    category: str
    description: Optional[str] = None
    base_price: float
    seasonal_price: Optional[float] = None
    capacity: int
    amenities: List[str] = []
    images: List[str] = []
    floor: Optional[int] = None
    total_units: int = 1

class RoomUpdate(BaseModel):
    category: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[float] = None
    seasonal_price: Optional[float] = None
    capacity: Optional[int] = None
    amenities: Optional[List[str]] = None
    images: Optional[List[str]] = None
    floor: Optional[int] = None
    is_active: Optional[bool] = None
    status: Optional[str] = None
    total_units: Optional[int] = None
    discount_pct: Optional[float] = None
    discount_start: Optional[str] = None
    discount_end: Optional[str] = None


# ---- Customer ----
class Customer(BaseDocument):
    name: Optional[str] = None
    email: Optional[str] = None
    phone_no: str
    pass_hash: Optional[str] = Field(None, alias="pass")
    avatar_url: Optional[str] = None
    otp_verified: bool = False
    is_deleted: bool = False
    created_at: Optional[str] = None

class CustomerRegister(BaseModel):
    name: str
    email: str
    phone_no: str
    password: str

class CustomerLogin(BaseModel):
    email: str
    password: str


# ---- Admin ----
class Admin(BaseDocument):
    email: str
    pass_hash: Optional[str] = Field(None, alias="pass")
    phone: Optional[str] = None
    created_at: Optional[str] = None


# ---- Staff ----
class Staff(BaseDocument):
    name: str
    email: str
    phone: str
    role: str  # receptionist | housekeeping | kitchen | server | manager
    pass_hash: Optional[str] = Field(None, alias="pass")
    is_active: bool = True
    schedule: Optional[str] = None
    created_at: Optional[str] = None

class StaffCreate(BaseModel):
    name: str
    email: str
    phone: str
    role: str
    password: str

class StaffUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    schedule: Optional[str] = None


# ---- Booking ----
class Booking(BaseDocument):
    customer_id: str
    room_id: str
    check_in: str
    check_out: str
    nights: int
    guests: int = 1
    fare_per_night: float
    total_fare: float
    gst_percent: float
    gst_amount: float
    total_amount: float
    special_requests: Optional[str] = None
    payment_method: Optional[str] = None
    payment_status: str = "pending"
    status: str = "pending"
    booked_by: str = "customer"
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    room_number: Optional[str] = None
    room_category: Optional[str] = None
    created_at: Optional[str] = None

class BookingCreate(BaseModel):
    room_id: str
    check_in: str
    check_out: str
    guests: int = 1
    special_requests: Optional[str] = None
    payment_method: Optional[str] = "online"

class WalkInBooking(BaseModel):
    customer_name: str
    customer_phone: str
    room_id: str
    check_in: str
    check_out: str
    guests: int = 1
    payment_method: str = "cash"
    special_requests: Optional[str] = None


# ---- Bill ----
class Bill(BaseDocument):
    booking_id: str
    bill_number: str
    cust_name: str
    cust_phone: str
    room_number: str
    category: str
    check_in: str
    check_out: str
    nights: int
    fare_per_night: float
    total_fare: float
    gst_percent: float
    gst_amount: float
    total_amount: float
    extras: Optional[dict] = None
    hotel_name: Optional[str] = None
    hotel_address: Optional[str] = None
    hotel_phone: Optional[str] = None
    generated_at: Optional[str] = None


# ---- Inventory ----
class Inventory(BaseDocument):
    item_name: str
    category: str  # linen | toiletries | food | cleaning | maintenance
    quantity: int
    unit: str
    reorder_level: int = 10
    last_updated: Optional[str] = None
    updated_by: Optional[str] = None

class InventoryCreate(BaseModel):
    item_name: str
    category: str
    quantity: int
    unit: str
    reorder_level: int = 10

class InventoryUpdate(BaseModel):
    quantity: Optional[int] = None
    reorder_level: Optional[int] = None
    category: Optional[str] = None


# ---- Maintenance ----
class MaintenanceLog(BaseDocument):
    room_id: Optional[str] = None
    room_number: Optional[str] = None
    reported_by: str
    reported_by_name: Optional[str] = None
    assigned_to: Optional[str] = None
    assigned_to_name: Optional[str] = None
    title: str
    description: str
    priority: str = "medium"
    status: str = "open"
    resolved_at: Optional[str] = None
    created_at: Optional[str] = None

class MaintenanceCreate(BaseModel):
    room_number: Optional[str] = None
    title: str
    description: str
    priority: str = "medium"


# ---- Task ----
class Task(BaseDocument):
    staff_id: str
    staff_name: Optional[str] = None
    title: str
    description: Optional[str] = None
    room_number: Optional[str] = None
    task_type: str  # cleaning | service | delivery | inspection
    priority: str = "normal"
    status: str = "pending"
    due_time: Optional[str] = None
    completed_at: Optional[str] = None
    created_at: Optional[str] = None

class TaskCreate(BaseModel):
    staff_id: str
    title: str
    description: Optional[str] = None
    room_number: Optional[str] = None
    task_type: str
    priority: str = "normal"
    due_time: Optional[str] = None


# ---- Feedback ----
class Feedback(BaseDocument):
    customer_id: Optional[str] = None
    cust_name: str
    rating: int
    title: Optional[str] = None
    comment: str
    location: Optional[str] = None
    status: str = "pending"
    created_at: Optional[str] = None

class FeedbackCreate(BaseModel):
    booking_id: Optional[str] = None
    cust_name: str
    rating: int
    title: Optional[str] = None
    comment: str
    location: Optional[str] = None


# ---- Enquiry ----
class Enquiry(BaseDocument):
    name: str
    phone: str
    email: Optional[str] = None
    check_in: Optional[str] = None
    message: str
    is_responded: bool = False
    response: Optional[str] = None
    created_at: Optional[str] = None

class EnquiryCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    check_in: Optional[str] = None
    message: str


# ---- Auth ----
class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    token: str
    user: dict
