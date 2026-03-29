"""
Seed script for Hotel Management System
Run: python seed.py
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
import os
import bcrypt
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]


def hash_pw(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


ROOM_IMAGES = {
    "Standard": [
        "https://images.pexels.com/photos/97083/pexels-photo-97083.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "Deluxe": [
        "https://images.pexels.com/photos/1579253/pexels-photo-1579253.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/2029722/pexels-photo-2029722.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "Family": [
        "https://images.pexels.com/photos/1454806/pexels-photo-1454806.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/3225531/pexels-photo-3225531.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/2631746/pexels-photo-2631746.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "Suite": [
        "https://images.unsplash.com/photo-1754294681773-25c7a42e503b?w=800",
        "https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/2034335/pexels-photo-2034335.jpeg?auto=compress&cs=tinysrgb&w=800"
    ]
}


async def seed():
    print("Starting seed...")

    # Clear collections
    for col in ["admins", "staff", "customers", "rooms", "bookings", "bills", "inventory", "maintenance_logs", "tasks", "feedback", "enquiries", "hotel_settings"]:
        await db[col].drop()
    print("Collections cleared.")

    # Hotel Settings
    await db.hotel_settings.insert_one({
        "hotel_name": "Panchavati Hotel, Nashik",
        "gst_percent": 12.0,
        "address": "Near Ramkund Ghat, Panchavati, Nashik, Maharashtra 422003",
        "phone": "+91 98765 43210",
        "email": "info@panchavatihotel.com",
        "logo_url": None,
        "updated_at": datetime.now(timezone.utc).isoformat()
    })
    print("Hotel settings seeded.")

    # Admin
    await db.admins.insert_one({
        "email": "admin@hotel.com",
        "pass": hash_pw("admin123"),
        "phone": "+91 98765 00000",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    print("Admin seeded: admin@hotel.com / admin123")

    # Staff
    staff_data = [
        {"name": "John Smith", "email": "john@hotel.com", "phone": "+91 98765 11111", "role": "receptionist", "password": "recep123"},
        {"name": "Mary Johnson", "email": "mary@hotel.com", "phone": "+91 98765 22222", "role": "receptionist", "password": "recep123"},
        {"name": "Ravi Kumar", "email": "ravi@hotel.com", "phone": "+91 98765 33333", "role": "housekeeping", "password": "worker123"},
        {"name": "Priya Sharma", "email": "priya@hotel.com", "phone": "+91 98765 44444", "role": "kitchen", "password": "worker123"},
        {"name": "Suresh Patel", "email": "suresh@hotel.com", "phone": "+91 98765 55555", "role": "server", "password": "worker123"},
    ]
    for s in staff_data:
        await db.staff.insert_one({
            "name": s["name"],
            "email": s["email"],
            "phone": s["phone"],
            "role": s["role"],
            "pass": hash_pw(s["password"]),
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    print("Staff seeded: john@hotel.com, mary@hotel.com / recep123 | ravi, priya, suresh / worker123")

    # Rooms
    rooms_data = [
        {"room_number": "101", "category": "Standard", "description": "Comfortable standard room with modern amenities and city view.", "base_price": 1500, "seasonal_price": 2200, "capacity": 2, "floor": 1, "amenities": ["Free WiFi", "Air Conditioning", "LED TV", "Hot Water", "Room Service"], "total_units": 1},
        {"room_number": "102", "category": "Standard", "description": "Cozy standard room ideal for solo travelers or couples.", "base_price": 1500, "seasonal_price": 2200, "capacity": 2, "floor": 1, "amenities": ["Free WiFi", "Air Conditioning", "LED TV", "Hot Water", "Mini Fridge"], "total_units": 1},
        {"room_number": "201", "category": "Standard", "description": "Standard room on second floor with garden view.", "base_price": 1600, "seasonal_price": 2300, "capacity": 2, "floor": 2, "amenities": ["Free WiFi", "Air Conditioning", "LED TV", "Hot Water", "Balcony"], "total_units": 1},
        {"room_number": "202", "category": "Standard", "description": "Spacious standard room with twin beds.", "base_price": 1600, "seasonal_price": 2300, "capacity": 2, "floor": 2, "amenities": ["Free WiFi", "Air Conditioning", "LED TV", "Hot Water", "Work Desk"], "total_units": 1},
        {"room_number": "301", "category": "Deluxe", "description": "Elegant deluxe room with premium furnishings and city view.", "base_price": 2500, "seasonal_price": 3800, "capacity": 3, "floor": 3, "amenities": ["Free WiFi", "Air Conditioning", "Smart TV", "Hot Water", "Mini Bar", "Bathtub", "Room Service"], "total_units": 1},
        {"room_number": "302", "category": "Deluxe", "description": "Luxurious deluxe room with king-size bed and spa bathroom.", "base_price": 2600, "seasonal_price": 3900, "capacity": 2, "floor": 3, "amenities": ["Free WiFi", "Air Conditioning", "Smart TV", "Hot Water", "Mini Bar", "Walk-in Shower", "Concierge"], "total_units": 1},
        {"room_number": "303", "category": "Deluxe", "description": "Premium deluxe room with panoramic views.", "base_price": 2800, "seasonal_price": 4200, "capacity": 3, "floor": 3, "amenities": ["Free WiFi", "Air Conditioning", "Smart TV", "Mini Bar", "Bathtub", "Private Balcony"], "total_units": 1},
        {"room_number": "401", "category": "Family", "description": "Spacious family room with two bedrooms and living area.", "base_price": 3500, "seasonal_price": 5000, "capacity": 4, "floor": 4, "amenities": ["Free WiFi", "Air Conditioning", "2 LED TVs", "Hot Water", "Kitchen", "Living Area", "Room Service"], "total_units": 1},
        {"room_number": "402", "category": "Family", "description": "Family suite with bunk beds for kids and master bedroom.", "base_price": 3800, "seasonal_price": 5500, "capacity": 5, "floor": 4, "amenities": ["Free WiFi", "Air Conditioning", "2 Smart TVs", "Hot Water", "Kitchen", "Kids Play Area", "Balcony"], "total_units": 1},
        {"room_number": "501", "category": "Suite", "description": "Presidential suite with panoramic views, butler service, and private pool.", "base_price": 6000, "seasonal_price": 9000, "capacity": 2, "floor": 5, "amenities": ["Free WiFi", "Air Conditioning", "Smart TVs", "Private Pool", "Butler Service", "Mini Bar", "Jacuzzi", "Premium Dining", "Concierge"], "total_units": 1},
    ]
    now = datetime.now(timezone.utc)
    discount_start = (now + timedelta(days=5)).isoformat()
    discount_end = (now + timedelta(days=90)).isoformat()
    room_ids = []
    for r in rooms_data:
        doc = {
            **r,
            "images": ROOM_IMAGES.get(r["category"], ROOM_IMAGES["Standard"]),
            "is_active": True,
            "status": "available",
            "discount_start": discount_start,
            "discount_end": discount_end,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        result = await db.rooms.insert_one(doc)
        room_ids.append(str(result.inserted_id))
    print(f"Seeded {len(rooms_data)} rooms.")

    # Customers
    customers_data = [
        {"name": "Amit Mehta", "email": "amit@example.com", "phone_no": "+91 90000 11111", "password": "test123"},
        {"name": "Sita Rao", "email": "sita@example.com", "phone_no": "+91 90000 22222", "password": "test123"},
        {"name": "David Wilson", "email": "david@example.com", "phone_no": "+91 90000 33333", "password": "test123"},
    ]
    customer_ids = []
    for c in customers_data:
        result = await db.customers.insert_one({
            "name": c["name"],
            "email": c["email"],
            "phone_no": c["phone_no"],
            "pass": hash_pw(c["password"]),
            "is_deleted": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        customer_ids.append(str(result.inserted_id))
    print("Customers seeded: amit@example.com, sita@example.com, david@example.com / test123")

    # Sample Bookings
    gst = 12.0
    bookings = [
        {
            "customer_id": customer_ids[0], "room_id": room_ids[0],
            "check_in": (now - timedelta(days=2)).isoformat(), "check_out": (now + timedelta(days=1)).isoformat(),
            "nights": 3, "guests": 2, "fare_per_night": 1500, "total_fare": 4500,
            "gst_percent": gst, "gst_amount": 540, "total_amount": 5040,
            "payment_method": "online", "payment_status": "paid", "status": "checked_in",
            "booked_by": "customer", "customer_name": "Amit Mehta", "customer_phone": "+91 90000 11111",
            "room_number": "101", "room_category": "Standard", "created_at": (now - timedelta(days=3)).isoformat()
        },
        {
            "customer_id": customer_ids[1], "room_id": room_ids[4],
            "check_in": (now + timedelta(days=3)).isoformat(), "check_out": (now + timedelta(days=5)).isoformat(),
            "nights": 2, "guests": 2, "fare_per_night": 2500, "total_fare": 5000,
            "gst_percent": gst, "gst_amount": 600, "total_amount": 5600,
            "payment_method": "online", "payment_status": "paid", "status": "confirmed",
            "booked_by": "customer", "customer_name": "Sita Rao", "customer_phone": "+91 90000 22222",
            "room_number": "301", "room_category": "Deluxe", "created_at": (now - timedelta(days=1)).isoformat()
        },
        {
            "customer_id": customer_ids[2], "room_id": room_ids[2],
            "check_in": (now - timedelta(days=5)).isoformat(), "check_out": (now - timedelta(days=2)).isoformat(),
            "nights": 3, "guests": 1, "fare_per_night": 1600, "total_fare": 4800,
            "gst_percent": gst, "gst_amount": 576, "total_amount": 5376,
            "payment_method": "cash", "payment_status": "paid", "status": "checked_out",
            "booked_by": "receptionist", "customer_name": "David Wilson", "customer_phone": "+91 90000 33333",
            "room_number": "201", "room_category": "Standard", "created_at": (now - timedelta(days=6)).isoformat()
        }
    ]
    booking_ids = []
    for b in bookings:
        result = await db.bookings.insert_one(b)
        booking_ids.append(str(result.inserted_id))
    print("Sample bookings seeded.")

    # Update room statuses
    await db.rooms.update_one({"room_number": "101"}, {"$set": {"status": "occupied"}})
    await db.rooms.update_one({"room_number": "201"}, {"$set": {"status": "cleaning"}})

    # Bills for checked_out bookings
    bill_doc = {
        "booking_id": booking_ids[2],
        "bill_number": "BILL-2024-00001",
        "cust_name": "David Wilson", "cust_phone": "+91 90000 33333",
        "room_number": "201", "category": "Standard",
        "check_in": bookings[2]["check_in"], "check_out": bookings[2]["check_out"],
        "nights": 3, "fare_per_night": 1600, "total_fare": 4800,
        "gst_percent": 12, "gst_amount": 576, "total_amount": 5376,
        "hotel_name": "Panchavati Hotel, Nashik", "hotel_address": "Near Ramkund Ghat, Panchavati, Nashik",
        "hotel_phone": "+91 98765 43210", "generated_at": now.isoformat()
    }
    await db.bills.insert_one(bill_doc)
    print("Bill seeded.")

    # Inventory
    inventory_items = [
        {"item_name": "Bed Sheets", "category": "linen", "quantity": 50, "unit": "pieces", "reorder_level": 20},
        {"item_name": "Pillow Covers", "category": "linen", "quantity": 80, "unit": "pieces", "reorder_level": 30},
        {"item_name": "Bath Towels", "category": "linen", "quantity": 5, "unit": "pieces", "reorder_level": 25},  # low
        {"item_name": "Shampoo Bottles", "category": "toiletries", "quantity": 100, "unit": "bottles", "reorder_level": 50},
        {"item_name": "Soap Bars", "category": "toiletries", "quantity": 8, "unit": "bars", "reorder_level": 40},  # low
        {"item_name": "Rice", "category": "food", "quantity": 30, "unit": "kg", "reorder_level": 15},
        {"item_name": "Cooking Oil", "category": "food", "quantity": 10, "unit": "liters", "reorder_level": 5},
        {"item_name": "Floor Cleaner", "category": "cleaning", "quantity": 15, "unit": "liters", "reorder_level": 8},
        {"item_name": "Bleach", "category": "cleaning", "quantity": 3, "unit": "liters", "reorder_level": 5},  # low
        {"item_name": "Light Bulbs", "category": "maintenance", "quantity": 25, "unit": "pieces", "reorder_level": 10},
    ]
    for item in inventory_items:
        item["last_updated"] = datetime.now(timezone.utc).isoformat()
        await db.inventory.insert_one(item)
    print("Inventory seeded.")

    # Feedback
    feedback_data = [
        {"cust_name": "Amit Mehta", "rating": 5, "title": "Excellent Stay!", "comment": "The room was spotless and the staff was incredibly helpful. Will definitely come back!", "status": "published", "created_at": (now - timedelta(days=1)).isoformat()},
        {"cust_name": "Priya S", "rating": 4, "title": "Great Experience", "comment": "Beautiful hotel with amazing amenities. The breakfast was delicious.", "status": "pending", "created_at": (now - timedelta(days=2)).isoformat()},
        {"cust_name": "Rahul K", "rating": 3, "title": "Good but could improve", "comment": "Nice hotel overall but the WiFi was a bit slow. The room service was prompt.", "status": "pending", "created_at": (now - timedelta(days=3)).isoformat()},
    ]
    for f in feedback_data:
        await db.feedback.insert_one(f)
    print("Feedback seeded.")

    # Enquiries
    enquiries_data = [
        {"name": "Raj Malhotra", "phone": "+91 98765 99999", "email": "raj@example.com", "check_in": (now + timedelta(days=10)).isoformat(), "message": "I need a deluxe room for 3 nights. Do you have any special packages?", "is_responded": False, "created_at": (now - timedelta(hours=2)).isoformat()},
        {"name": "Lisa Thomas", "phone": "+91 98765 88888", "email": "lisa@example.com", "check_in": (now + timedelta(days=15)).isoformat(), "message": "Looking for a family room for 5 people for a week.", "is_responded": False, "created_at": (now - timedelta(hours=5)).isoformat()},
        {"name": "Vikram Joshi", "phone": "+91 98765 77777", "email": None, "check_in": None, "message": "Do you have conference room facilities?", "is_responded": True, "response": "Yes, we have a conference room for up to 50 people. Contact us for more details.", "created_at": (now - timedelta(days=1)).isoformat()},
    ]
    for e in enquiries_data:
        await db.enquiries.insert_one(e)
    print("Enquiries seeded.")

    # Maintenance logs
    staff_list = await db.staff.find({}).to_list(10)
    if staff_list:
        maintenance_data = [
            {"room_number": "102", "reported_by": str(staff_list[0]["_id"]), "reported_by_name": staff_list[0]["name"], "title": "AC Not Cooling", "description": "The AC in room 102 is not cooling properly. Needs servicing.", "priority": "high", "status": "open", "created_at": (now - timedelta(hours=3)).isoformat()},
            {"room_number": "301", "reported_by": str(staff_list[2]["_id"]), "reported_by_name": staff_list[2]["name"], "title": "Leaking Faucet", "description": "Bathroom faucet is leaking in room 301.", "priority": "medium", "status": "in_progress", "created_at": (now - timedelta(hours=8)).isoformat()},
        ]
        for m in maintenance_data:
            await db.maintenance_logs.insert_one(m)
        print("Maintenance logs seeded.")

        # Tasks
        tasks_data = [
            {"staff_id": str(staff_list[2]["_id"]), "staff_name": staff_list[2]["name"], "title": "Clean Room 201", "description": "Deep cleaning after checkout", "room_number": "201", "task_type": "cleaning", "priority": "high", "status": "pending", "created_at": now.isoformat()},
            {"staff_id": str(staff_list[4]["_id"]) if len(staff_list) > 4 else str(staff_list[0]["_id"]), "staff_name": staff_list[4]["name"] if len(staff_list) > 4 else staff_list[0]["name"], "title": "Room Service - Room 101", "description": "Deliver breakfast to room 101", "room_number": "101", "task_type": "service", "priority": "normal", "status": "pending", "created_at": now.isoformat()},
        ]
        for t in tasks_data:
            await db.tasks.insert_one(t)
        print("Tasks seeded.")

    print("\nSeed completed successfully!")
    print("\nLogin Credentials:")
    print("  Admin:       admin@hotel.com     / admin123")
    print("  Receptionist: john@hotel.com      / recep123")
    print("  Receptionist: mary@hotel.com      / recep123")
    print("  Housekeeping: ravi@hotel.com      / worker123")
    print("  Kitchen:      priya@hotel.com     / worker123")
    print("  Server:       suresh@hotel.com    / worker123")
    print("  Customer:     amit@example.com    / test123")
    print("  Customer:     sita@example.com    / test123")


if __name__ == "__main__":
    asyncio.run(seed())
