import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { roomsApi } from '../../api/rooms';
import { staffApi } from '../../api/admin';
import Navbar from '../../components/common/Navbar';
import {
  MapPin, Phone, Mail, Star, Wifi, Coffee, Wind, Shield,
  ChevronRight, Users, CalendarCheck, Award, Utensils,
  Car, Waves, Clock, CheckCircle
} from 'lucide-react';

const HERO_IMG = "https://images.unsplash.com/photo-1761645749643-1f44c6684558?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwyfHxOYXNoaWslMjBHb2RhdmFyaSUyMHJpdmVyJTIwZ2hhdCUyMHRlbXBsZSUyMEluZGlhfGVufDB8fHx8MTc3NDc2MzQxOHww&ixlib=rb-4.1.0&q=85";
const ABOUT_IMG = "https://images.pexels.com/photos/5972824/pexels-photo-5972824.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function RoomCard({ room }) {
  return (
    <div
      className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col border border-gray-100"
      data-testid={`room-card-${room._id}`}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={room.images?.[0] || 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=400'}
          alt={`Room ${room.room_number}`}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute top-3 left-3 bg-[#2D6A4F] text-white text-xs px-3 py-1 rounded-full font-semibold uppercase tracking-wide">
          {room.category}
        </span>
        {room.status === 'available' && (
          <span className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
            Available
          </span>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-bold text-[#1B1B1B] text-base">Room {room.room_number}</h3>
            <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-1">
              <Users className="h-3 w-3" /> Up to {room.capacity} guests
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold text-[#E76F00] text-lg">{formatCurrency(room.base_price)}</p>
            <p className="text-xs text-[#6B7280]">per night</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {room.amenities?.slice(0, 3).map((a) => (
            <span key={a} className="bg-[#D8F3DC] text-[#2D6A4F] text-xs px-2.5 py-0.5 rounded-full font-medium">{a}</span>
          ))}
          {room.amenities?.length > 3 && (
            <span className="bg-gray-100 text-[#6B7280] text-xs px-2.5 py-0.5 rounded-full">+{room.amenities.length - 3} more</span>
          )}
        </div>
        <Link
          to={`/rooms/${room._id}`}
          className="mt-auto bg-[#2D6A4F] hover:bg-[#1f4d38] text-white text-sm font-semibold text-center py-2.5 rounded-xl transition-colors"
          data-testid={`book-room-${room._id}`}
        >
          View &amp; Book
        </Link>
      </div>
    </div>
  );
}

function TestimonialCard({ fb }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex gap-1 mb-3">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < fb.rating ? 'fill-[#E76F00] text-[#E76F00]' : 'text-gray-200'}`} />
        ))}
      </div>
      {fb.title && <p className="font-semibold text-sm text-[#1B1B1B] mb-2">{fb.title}</p>}
      <p className="text-sm text-[#6B7280] mb-4 line-clamp-3 leading-relaxed">{fb.comment}</p>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-[#D8F3DC] flex items-center justify-center text-[#2D6A4F] font-bold text-sm">
          {fb.cust_name?.[0] || 'G'}
        </div>
        <p className="text-xs font-semibold text-[#2D6A4F]">{fb.cust_name}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', category: '', guests: 1 });

  useEffect(() => {
    roomsApi.list({ limit: 4 }).then(r => setRooms(r.data.data || [])).catch(() => {});
    staffApi.publishedFeedback().then(r => setFeedback(r.data.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.checkIn) params.set('checkIn', search.checkIn);
    if (search.checkOut) params.set('checkOut', search.checkOut);
    if (search.category) params.set('category', search.category);
    if (search.guests) params.set('guests', search.guests);
    navigate(`/rooms?${params.toString()}`);
  };

  const amenities = [
    { icon: <Wifi className="h-7 w-7 text-[#2D6A4F]" />, title: "Free High-Speed WiFi", desc: "Stay connected throughout your stay with complimentary broadband" },
    { icon: <Utensils className="h-7 w-7 text-[#2D6A4F]" />, title: "Multi-Cuisine Restaurant", desc: "Savour authentic Maharashtrian thali & continental delicacies" },
    { icon: <Clock className="h-7 w-7 text-[#2D6A4F]" />, title: "24/7 Room Service", desc: "Round-the-clock service so you're always comfortable" },
    { icon: <Car className="h-7 w-7 text-[#2D6A4F]" />, title: "Free Parking", desc: "Spacious secured parking for all guests" },
    { icon: <Waves className="h-7 w-7 text-[#2D6A4F]" />, title: "Swimming Pool", desc: "Relax in our outdoor pool with serene garden views" },
    { icon: <Shield className="h-7 w-7 text-[#2D6A4F]" />, title: "24/7 Security", desc: "CCTV surveillance and trained security personnel" },
  ];

  const highlights = [
    { value: '50+', label: 'Luxury Rooms' },
    { value: '15+', label: 'Years of Excellence' },
    { value: '10K+', label: 'Happy Guests' },
    { value: '4.8', label: 'Average Rating' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero Section ── */}
      <section className="relative min-h-[90vh] sm:min-h-screen flex flex-col items-center justify-center overflow-hidden">
        <img
          src={HERO_IMG}
          alt="Panchavati Hotel — Nashik"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/70" />

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white px-4 w-full max-w-5xl mx-auto pt-12 pb-6">
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] font-bold text-[#E76F00] mb-3 sm:mb-4">
            Welcome to Sacred Nashik
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight leading-tight mb-3 sm:mb-4 drop-shadow-2xl">
            Panchavati Hotel
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-white/85 mb-2 font-light tracking-wide">
            Where the Godavari Blesses Every Stay
          </p>
          <p className="text-sm text-white/65 mb-8 sm:mb-10 max-w-lg mx-auto leading-relaxed">
            Experience authentic Maharashtrian hospitality in the heart of Panchavati, Nashik — steps away from the sacred Ramkund Ghat
          </p>

          {/* Search Form Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-2xl text-[#1B1B1B] max-w-4xl mx-auto">
            <p className="text-xs font-semibold text-[#2D6A4F] uppercase tracking-widest mb-3 text-left">Find Your Perfect Room</p>
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Check-In Date</label>
                  <input
                    type="date"
                    value={search.checkIn}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setSearch({ ...search, checkIn: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] bg-gray-50"
                    data-testid="hero-checkin"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Check-Out Date</label>
                  <input
                    type="date"
                    value={search.checkOut}
                    min={search.checkIn || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setSearch({ ...search, checkOut: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] bg-gray-50"
                    data-testid="hero-checkout"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Room Type</label>
                  <select
                    value={search.category}
                    onChange={(e) => setSearch({ ...search, category: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] bg-gray-50"
                    data-testid="hero-category"
                  >
                    <option value="">Any Category</option>
                    {['Standard', 'Deluxe', 'Suite', 'Family', 'Presidential'].map(c => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Guests</label>
                  <div className="flex gap-2">
                    <input
                      type="number" min="1" max="10" value={search.guests}
                      onChange={(e) => setSearch({ ...search, guests: parseInt(e.target.value) })}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] bg-gray-50"
                      data-testid="hero-guests"
                    />
                    <button
                      type="submit"
                      className="bg-[#E76F00] hover:bg-[#C45E00] text-white px-5 py-2.5 rounded-xl font-bold transition-colors whitespace-nowrap text-sm shadow-md"
                      data-testid="hero-search-button"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="bg-[#2D6A4F] text-white py-8 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {highlights.map((h, i) => (
            <div key={i} className="flex flex-col items-center">
              <p className="text-3xl sm:text-4xl font-extrabold text-[#E76F00]">{h.value}</p>
              <p className="text-sm text-white/75 mt-1 font-medium">{h.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Why Choose Panchavati ── */}
      <section className="py-16 sm:py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#E76F00] mb-2">Our Promise</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1B1B1B]">Why Guests Love Us</h2>
            <p className="text-[#6B7280] mt-3 max-w-xl mx-auto text-sm sm:text-base">
              From spiritual serenity to modern luxury — we blend the best of both worlds in sacred Panchavati.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {amenities.map((f, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 flex items-start gap-4 shadow-sm border border-gray-100 hover:shadow-md hover:border-[#2D6A4F]/20 transition-all duration-300"
              >
                <div className="bg-[#D8F3DC] p-3 rounded-xl shrink-0">{f.icon}</div>
                <div>
                  <h3 className="font-bold text-[#1B1B1B] mb-1 text-sm sm:text-base">{f.title}</h3>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About Section ── */}
      <section className="py-16 sm:py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <img
              src={ABOUT_IMG}
              alt="Panchavati Nashik Godavari Ghat"
              className="rounded-2xl shadow-xl w-full object-cover h-72 sm:h-96"
            />
            <div className="absolute -bottom-4 -right-4 bg-[#2D6A4F] text-white rounded-2xl px-5 py-4 shadow-lg hidden sm:block">
              <p className="text-2xl font-extrabold">15+</p>
              <p className="text-xs text-white/80">Years Serving Nashik</p>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#E76F00] mb-2">Our Story</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1B1B1B] mb-4 leading-tight">
              The Soul of Panchavati<br className="hidden sm:block" /> in Every Room
            </h2>
            <p className="text-[#6B7280] mb-4 leading-relaxed text-sm sm:text-base">
              Nestled in the holy city of Nashik, Panchavati Hotel has been a landmark of warm hospitality
              since 2009. Located near the sacred Ramkund Ghat on the banks of the Godavari river, we offer
              a serene retreat for pilgrims, families, and travellers alike.
            </p>
            <p className="text-[#6B7280] mb-6 leading-relaxed text-sm sm:text-base">
              Our hotel combines authentic Maharashtrian charm with modern amenities — from air-conditioned
              rooms with river views to a restaurant serving traditional Nashik cuisine.
            </p>
            <ul className="space-y-2 mb-8">
              {[
                'Prime location — 2 minutes from Ramkund Ghat',
                'Air-conditioned rooms with scenic views',
                'Authentic Nashik & continental cuisine',
                'Easy access to Trimbakeshwar & Shirdi',
              ].map((point, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#1B1B1B]">
                  <CheckCircle className="h-4 w-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 bg-[#2D6A4F] hover:bg-[#1f4d38] text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm"
              data-testid="about-explore-rooms-link"
            >
              Explore Our Rooms <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Featured Rooms ── */}
      <section className="py-16 sm:py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#E76F00] mb-1">Accommodation</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1B1B1B]">Our Rooms &amp; Suites</h2>
              <p className="text-[#6B7280] mt-2 text-sm sm:text-base">Carefully designed spaces for the most comfortable stay in Nashik.</p>
            </div>
            <Link
              to="/rooms"
              className="flex items-center gap-1 text-[#2D6A4F] font-semibold text-sm hover:underline shrink-0"
              data-testid="view-all-rooms-link"
            >
              View All Rooms <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {rooms.length > 0 ? rooms.map(r => <RoomCard key={r._id} room={r} />) : (
              [...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
              ))
            )}
          </div>
        </div>
      </section>

      {/* ── Special Offer Banner ── */}
      <section className="py-12 px-4 bg-[#E76F00]">
        <div className="max-w-4xl mx-auto text-center text-white">
          <p className="text-xs uppercase tracking-[0.25em] font-bold text-white/80 mb-2">Limited Time Offer</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Stay 2 Nights, Get Complimentary Breakfast!</h2>
          <p className="text-white/85 text-sm sm:text-base mb-6">Book any room for 2+ nights and enjoy free breakfast for 2 guests daily. Valid on all room categories.</p>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 bg-white text-[#E76F00] font-bold px-8 py-3 rounded-xl hover:bg-gray-100 transition-colors text-sm sm:text-base shadow-md"
            data-testid="offer-book-now-link"
          >
            Book Now &amp; Save <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* ── Testimonials ── */}
      {feedback.length > 0 && (
        <section className="py-16 sm:py-20 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#E76F00] mb-1">Guest Reviews</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1B1B1B]">What Our Guests Say</h2>
              <p className="text-[#6B7280] mt-2 text-sm">Real experiences from our valued guests.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {feedback.slice(0, 3).map(f => <TestimonialCard key={f._id} fb={f} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Contact Strip ── */}
      <section className="bg-[#2D6A4F] text-white py-14 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#E76F00] mb-1">Get In Touch</p>
            <h2 className="text-2xl sm:text-3xl font-bold">Visit Panchavati Hotel, Nashik</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white/10 p-4 rounded-full">
                <MapPin className="h-6 w-6 text-[#E76F00]" />
              </div>
              <p className="font-semibold text-base">Our Location</p>
              <p className="text-white/70 text-sm leading-relaxed">
                Near Ramkund Ghat, Panchavati,<br />Nashik, Maharashtra 422003
              </p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white/10 p-4 rounded-full">
                <Phone className="h-6 w-6 text-[#E76F00]" />
              </div>
              <p className="font-semibold text-base">Call Us</p>
              <p className="text-white/70 text-sm">+91 98765 43210</p>
              <p className="text-white/70 text-sm">+91 0253-2596700</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white/10 p-4 rounded-full">
                <Mail className="h-6 w-6 text-[#E76F00]" />
              </div>
              <p className="font-semibold text-base">Email Us</p>
              <p className="text-white/70 text-sm">info@panchavatihotel.com</p>
              <p className="text-white/70 text-sm">reservations@panchavatihotel.com</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-[#111] text-white/50 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#2D6A4F] flex items-center justify-center text-white font-bold text-sm shrink-0">
              P
            </div>
            <p className="text-white/70 font-semibold text-sm">Panchavati Hotel, Nashik</p>
          </div>
          <p className="text-xs text-center">
            © {new Date().getFullYear()} Panchavati Hotel. All rights reserved. | Near Ramkund Ghat, Nashik
          </p>
          <div className="flex gap-4 text-xs">
            <Link to="/rooms" className="hover:text-white transition-colors">Rooms</Link>
            <Link to="/login" className="hover:text-white transition-colors">Staff Login</Link>
            <Link to="/register" className="hover:text-white transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
