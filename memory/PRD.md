# Hotel Management System — PRD

## Project Overview
A full-stack Hotel Management System built with React (frontend) + FastAPI (Python backend) + MongoDB.

## Architecture
- **Frontend**: React 18, React Router v6, Tailwind CSS, Axios, jsPDF (PDF bills), recharts (charts)
- **Backend**: FastAPI Python, Motor (async MongoDB), PyJWT, bcrypt, Pydantic v2
- **Database**: MongoDB (hotel_management db)
- **Auth**: JWT-based role auth (admin/staff/customer)

## What's Been Implemented (March 2025)

### Backend APIs
- `POST /api/auth/login` — unified login for admin/staff/customer
- `POST /api/auth/register` — customer registration
- `GET/POST/PUT/DELETE /api/rooms` — room CRUD with availability check
- `GET /api/rooms/:id/availability` — booked date ranges for calendar
- `POST /api/bookings` — create booking with GST calculation
- `POST /api/bookings/verify-payment` — mock payment confirmation
- `POST /api/bookings/walkin` — receptionist walk-in booking
- `GET /api/bookings/my` — customer's bookings
- `GET /api/bookings` — admin/receptionist all bookings
- `GET /api/bookings/today` — today's checkins/checkouts
- `PUT /api/bookings/:id/checkin|checkout|cancel` — booking status
- `GET /api/bookings/:id/bill` — get/generate bill
- Admin APIs: dashboard, staff CRUD, inventory CRUD, maintenance, feedback, enquiries, customers, reports, settings
- Staff APIs: maintenance reporting, feedback submission, task management, customer profile

### Frontend Pages
**Public**: Home (hero + search + rooms + testimonials), Rooms (filters), Room Detail (booking panel), Login, Register
**Customer**: My Bookings (tabs + bill download + cancel), Profile, Feedback
**Receptionist**: Dashboard, Bookings (checkin/checkout), Room Grid, Bill Generator (PDF), Walk-in, Maintenance
**Admin**: Dashboard (charts + stats), Manage Rooms, Manage Staff, All Bookings, Reports, Inventory, Maintenance, Feedback, Enquiries, Customers, Settings
**Worker**: My Tasks, Report Issue, Schedule

### Seed Data
- 1 admin, 5 staff (2 receptionists, 1 housekeeping, 1 kitchen, 1 server)
- 10 rooms (Standard x4, Deluxe x3, Family x2, Suite x1)
- 3 customers, 3 bookings, 10 inventory items, 3 feedback, 3 enquiries

### Business Logic
- GST calculated from HotelSettings (configurable)
- Availability check prevents double-booking
- Bill auto-generation on checkout with PDF download (jsPDF)
- Role-based route protection
- Payment mocked (Razorpay integration ready)

## P0 — Critical (Done)
- [x] Auth system (admin/staff/customer)
- [x] Room management
- [x] Booking lifecycle (create → confirm → checkin → checkout)
- [x] Bill generation + PDF download
- [x] Admin dashboard with stats

## P1 — High Priority (Done)
- [x] Walk-in booking (receptionist)
- [x] Room grid visual (receptionist)
- [x] Inventory management
- [x] Maintenance log
- [x] Feedback moderation
- [x] Enquiry management

## P2 — Backlog (Future)
- [ ] Real Razorpay payment integration
- [ ] Twilio OTP login
- [ ] Cloudinary image upload
- [ ] Email notifications on booking/checkout
- [ ] Availability calendar (visual, date-disabled)
- [ ] Shadcn date picker (replace native HTML inputs)
- [ ] Room seasonal pricing UI
- [ ] Task assignment UI for admin
- [ ] CSV export for bookings

## Known Limitations
- Razorpay MOCKED (UI flow complete, auto-confirms payment)
- No OTP login (email+password only)
- Images are static URLs (no Cloudinary upload)
- No email notifications
