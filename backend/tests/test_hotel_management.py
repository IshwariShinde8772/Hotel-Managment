"""Hotel Management System - Backend API Tests"""
import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


# ---- Fixtures ----
@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@hotel.com", "password": "admin123"})
    assert r.status_code == 200
    return r.json()["token"]

@pytest.fixture(scope="module")
def receptionist_token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "john@hotel.com", "password": "recep123"})
    assert r.status_code == 200
    return r.json()["token"]

@pytest.fixture(scope="module")
def customer_token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "amit@example.com", "password": "test123"})
    assert r.status_code == 200
    return r.json()["token"]

@pytest.fixture(scope="module")
def worker_token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "ravi@hotel.com", "password": "worker123"})
    assert r.status_code == 200
    return r.json()["token"]

def h(token):
    return {"Authorization": f"Bearer {token}"}


# ---- Auth Tests ----
class TestAuth:
    def test_admin_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@hotel.com", "password": "admin123"})
        assert r.status_code == 200
        data = r.json()
        assert "token" in data
        assert data["user"]["role"] == "admin"

    def test_receptionist_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "john@hotel.com", "password": "recep123"})
        assert r.status_code == 200
        assert r.json()["user"]["role"] == "receptionist"

    def test_worker_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "ravi@hotel.com", "password": "worker123"})
        assert r.status_code == 200

    def test_customer_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "amit@example.com", "password": "test123"})
        assert r.status_code == 200
        assert r.json()["user"]["role"] == "customer"

    def test_invalid_login(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "bad@test.com", "password": "wrong"})
        assert r.status_code in [401, 400]

    def test_customer_register(self):
        email = f"TEST_new_{int(time.time())}@example.com"
        r = requests.post(f"{BASE_URL}/api/auth/register", json={
            "name": "Test User",
            "email": email,
            "password": "pass123",
            "phone_no": f"99{int(time.time()) % 100000000:08d}"
        })
        assert r.status_code in [200, 201], f"Register failed: {r.text}"
        data = r.json()
        assert "token" in data


# ---- Room Tests ----
class TestRooms:
    def test_get_rooms_returns_10(self):
        r = requests.get(f"{BASE_URL}/api/rooms")
        assert r.status_code == 200
        data = r.json()
        rooms = data.get("data", [])
        assert len(rooms) >= 10, f"Expected 10+ rooms, got {len(rooms)}"

    def test_get_room_detail(self):
        r = requests.get(f"{BASE_URL}/api/rooms")
        rooms = r.json().get("data", [])
        room_id = rooms[0]["_id"]
        r2 = requests.get(f"{BASE_URL}/api/rooms/{room_id}")
        assert r2.status_code == 200
        assert r2.json()["data"]["_id"] == room_id


# ---- Booking Tests ----
class TestBookings:
    def test_create_booking(self, customer_token):
        r = requests.get(f"{BASE_URL}/api/rooms")
        rooms = r.json().get("data", [])
        room_id = rooms[0]["_id"]
        payload = {
            "room_id": room_id,
            "check_in": "2026-06-01",
            "check_out": "2026-06-03",
            "guests": 1
        }
        r2 = requests.post(f"{BASE_URL}/api/bookings", json=payload, headers=h(customer_token))
        assert r2.status_code in [200, 201], f"Booking failed: {r2.text}"
        data = r2.json()
        assert "razorpayOrderId" in data

    def test_verify_payment_mocked(self, customer_token):
        # Create a booking first
        rooms = requests.get(f"{BASE_URL}/api/rooms").json().get("data", [])
        room_id = rooms[1]["_id"]
        r = requests.post(f"{BASE_URL}/api/bookings", json={
            "room_id": room_id, "check_in": "2026-07-01", "check_out": "2026-07-02", "guests": 1
        }, headers=h(customer_token))
        booking_id = r.json()["data"]["_id"]
        # Verify payment (mocked)
        r2 = requests.post(f"{BASE_URL}/api/bookings/verify-payment", json={
            "booking_id": booking_id
        }, headers=h(customer_token))
        assert r2.status_code == 200

    def test_get_my_bookings(self, customer_token):
        r = requests.get(f"{BASE_URL}/api/bookings/my", headers=h(customer_token))
        assert r.status_code == 200
        data = r.json()
        assert data.get("success") == True
        assert isinstance(data.get("data"), list)

    def test_receptionist_list_bookings(self, receptionist_token):
        r = requests.get(f"{BASE_URL}/api/bookings", headers=h(receptionist_token))
        assert r.status_code == 200

    def test_today_bookings(self, receptionist_token):
        r = requests.get(f"{BASE_URL}/api/bookings/today", headers=h(receptionist_token))
        assert r.status_code == 200
        data = r.json()
        assert "checkins" in data["data"]


# ---- Admin Tests ----
class TestAdmin:
    def test_admin_dashboard_stats(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/admin/dashboard", headers=h(admin_token))
        assert r.status_code == 200
        data = r.json()["data"]
        assert "total_rooms" in data
        assert "total_bookings" in data

    def test_admin_get_staff(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/admin/staff", headers=h(admin_token))
        assert r.status_code == 200
        staff = r.json().get("data", [])
        assert len(staff) >= 1

    def test_admin_inventory_returns_10(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/admin/inventory", headers=h(admin_token))
        assert r.status_code == 200
        items = r.json().get("data", [])
        assert len(items) >= 10, f"Expected 10+ inventory items, got {len(items)}"

    def test_admin_rooms_via_rooms_endpoint(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/rooms", headers=h(admin_token))
        assert r.status_code == 200
        assert len(r.json().get("data", [])) >= 10


# ---- Staff Tests ----
class TestStaff:
    def test_worker_own_tasks(self, worker_token):
        r = requests.get(f"{BASE_URL}/api/staff/tasks/my", headers=h(worker_token))
        assert r.status_code == 200
        assert r.json().get("success") == True

    def test_receptionist_tasks_list(self, receptionist_token):
        r = requests.get(f"{BASE_URL}/api/staff/tasks", headers=h(receptionist_token))
        assert r.status_code == 200

    def test_feedback_submission(self):
        r = requests.post(f"{BASE_URL}/api/staff/feedback", json={
            "cust_name": "Test Guest",
            "rating": 5,
            "comment": "Great hotel!",
            "title": "Excellent Stay"
        })
        assert r.status_code in [200, 201], f"Feedback failed: {r.text}"

    def test_enquiry_submission(self):
        r = requests.post(f"{BASE_URL}/api/staff/enquiries", json={
            "name": "Enquiry Test",
            "phone": "9876543210",
            "email": "enquiry@test.com",
            "message": "Do you have pool?"
        })
        assert r.status_code in [200, 201]

    def test_customer_profile(self, customer_token):
        r = requests.get(f"{BASE_URL}/api/staff/customer/profile", headers=h(customer_token))
        assert r.status_code == 200
