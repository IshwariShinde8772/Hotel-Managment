# Panchavati Hotel Management System — PRD

## Project Overview
A full-stack Hotel Management System for **Panchavati Hotel, Nashik** (Maharashtra).
Built with React (frontend) + FastAPI (Python backend) + MongoDB.

## Hotel Identity
- **Hotel Name**: Panchavati Hotel
- **Location**: Near Ramkund Ghat, Panchavati, Nashik, Maharashtra 422003
- **Theme**: Primary Green (#2D6A4F) + Accent Orange (#E76F00)
- **Contact**: info@panchavatihotel.com | +91 98765 43210

## Architecture
- **Frontend**: React 18, React Router v6, Tailwind CSS, Axios, jsPDF (PDF bills), recharts (charts)
- **Backend**: FastAPI Python, Motor (async MongoDB), PyJWT, bcrypt, Pydantic v2
- **Database**: MongoDB (hotel_management db)
- **Auth**: JWT-based role auth (admin/staff/customer)

## What's Been Implemented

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
**Public**: Home (hero Nashik ghat + search + rooms + about + testimonials), Rooms (filters), Room Detail (booking panel), Login, Register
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

## Completed Work

### June 2025 — Initial MVP
- [x] Auth system (admin/staff/customer)
- [x] Room management
- [x] Booking lifecycle (create → confirm → checkin → checkout)
- [x] Bill generation + PDF download
- [x] Admin dashboard with stats
- [x] Walk-in booking (receptionist)
- [x] Room grid visual (receptionist)
- [x] Inventory management
- [x] Maintenance log
- [x] Feedback moderation
- [x] Enquiry management

### Feb 2026 — Panchavati Hotel Branding + Language + WhatsApp
- [x] Fixed Navbar.js duplicate export crash
- [x] Full Home page redesign — Nashik ghat hero, "Panchavati Hotel" branding, About section, Stats bar, Special offer banner
- [x] Updated ALL "Grand Stay Hotel" → "Panchavati Hotel, Nashik" across frontend (7 files) + backend
- [x] Updated all backend defaults and MongoDB hotel_settings to Panchavati Hotel
- [x] Updated PDF bill text in Bookings.js, BillGenerator.js, MyBookings.js
- [x] Responsive design (mobile/tablet/desktop)
- [x] Multilingual support: EN / HI (Hindi) / MR (Marathi) — full page translation via LanguageContext
- [x] Language persists across navigation via localStorage
- [x] WhatsApp floating button (bottom-right) with pulse animation and hover tooltip
- [x] Mobile hamburger menu includes language switcher buttons
- [x] Rooms listing page fully translated (EN/HI/MR) — filters, labels, buttons, status
- [x] Room Detail + Booking panel fully translated (EN/HI/MR) — amenities, pricing, form, confirmation

## P0 — Critical (Done)
- [x] Auth system
- [x] Room management
- [x] Booking lifecycle
- [x] Bill generation + PDF
- [x] Panchavati Hotel branding everywhere

## P1 — High Priority (Pending)
- [ ] Real Razorpay payment integration
- [ ] PDF Bill generation improvements (better layout, logo)

## P2 — Backlog (Future)
- [ ] Twilio OTP login
- [ ] Cloudinary image upload for rooms
- [ ] Email notifications on booking/checkout
- [ ] Availability calendar (visual, date-disabled)
- [ ] Room seasonal pricing UI
- [ ] CSV export for bookings
- [ ] Task assignment UI for admin

## Known Limitations
- Razorpay MOCKED (UI flow complete, auto-confirms payment)
- No OTP login (email+password only)
- Images are static URLs (no Cloudinary upload)
- No email notifications
