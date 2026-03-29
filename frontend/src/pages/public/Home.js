import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { roomsApi } from '../../api/rooms';
import { staffApi } from '../../api/admin';
import Navbar from '../../components/common/Navbar';
import { MapPin, Phone, Mail, Star, Wifi, Coffee, Wind, Shield, ChevronRight, Users, Bed } from 'lucide-react';

const HERO_IMG = "https://images.pexels.com/photos/14442396/pexels-photo-14442396.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function RoomCard({ room }) {
  return (
    <div className="bg-white rounded-xl shadow-md border border-black/5 overflow-hidden hover:shadow-lg transition-shadow border-l-4 border-l-[#2D6A4F] flex flex-col" data-testid={`room-card-${room._id}`}>
      <div className="relative h-48 overflow-hidden">
        <img src={room.images?.[0] || 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=400'} alt={room.room_number} className="w-full h-full object-cover" />
        <span className="absolute top-3 left-3 bg-[#2D6A4F] text-white text-xs px-2 py-1 rounded-full font-medium">{room.category}</span>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-bold text-[#1B1B1B]">Room {room.room_number}</h3>
            <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5"><Users className="h-3 w-3" /> Capacity: {room.capacity}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-[#E76F00]">{formatCurrency(room.base_price)}</p>
            <p className="text-xs text-[#6B7280]">/night</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {room.amenities?.slice(0, 3).map((a) => (
            <span key={a} className="bg-[#D8F3DC] text-[#2D6A4F] text-xs px-2 py-0.5 rounded-full">{a}</span>
          ))}
        </div>
        <Link
          to={`/rooms/${room._id}`}
          className="mt-auto bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm font-semibold text-center py-2 rounded-lg transition-colors"
          data-testid={`book-room-${room._id}`}
        >
          View & Book
        </Link>
      </div>
    </div>
  );
}

function TestimonialCard({ fb }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-black/5 border-l-4 border-l-[#E76F00]">
      <div className="flex gap-1 mb-2">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < fb.rating ? 'fill-[#E76F00] text-[#E76F00]' : 'text-gray-300'}`} />
        ))}
      </div>
      {fb.title && <p className="font-semibold text-sm text-[#1B1B1B] mb-1">{fb.title}</p>}
      <p className="text-sm text-[#6B7280] mb-3 line-clamp-3">{fb.comment}</p>
      <p className="text-xs font-medium text-[#2D6A4F]">— {fb.cust_name}</p>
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

  const features = [
    { icon: <Wifi className="h-6 w-6 text-[#2D6A4F]" />, title: "Free High-Speed WiFi", desc: "Stay connected throughout your visit" },
    { icon: <Coffee className="h-6 w-6 text-[#2D6A4F]" />, title: "Gourmet Restaurant", desc: "Enjoy world-class cuisine daily" },
    { icon: <Wind className="h-6 w-6 text-[#2D6A4F]" />, title: "24/7 Room Service", desc: "Anytime comfort at your doorstep" },
    { icon: <Shield className="h-6 w-6 text-[#2D6A4F]" />, title: "Secure & Safe", desc: "Your safety is our top priority" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <img src={HERO_IMG} alt="Grand Stay Hotel" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#E76F00] mb-3">Welcome to Luxury</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-4">
            Grand Stay Hotel
          </h1>
          <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">Experience unmatched comfort and elegance in the heart of Mumbai</p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="bg-white rounded-xl p-4 shadow-xl text-[#1B1B1B] max-w-3xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Check-In</label>
                <input type="date" value={search.checkIn} min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSearch({ ...search, checkIn: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="hero-checkin" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Check-Out</label>
                <input type="date" value={search.checkOut} min={search.checkIn || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSearch({ ...search, checkOut: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="hero-checkout" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Room Type</label>
                <select value={search.category} onChange={(e) => setSearch({ ...search, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="hero-category">
                  <option value="">Any Category</option>
                  {['Standard', 'Deluxe', 'Suite', 'Family', 'Presidential'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Guests</label>
                <div className="flex gap-2">
                  <input type="number" min="1" max="10" value={search.guests}
                    onChange={(e) => setSearch({ ...search, guests: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="hero-guests" />
                  <button type="submit" className="bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2 rounded-lg font-semibold transition-colors whitespace-nowrap text-sm" data-testid="hero-search-button">
                    Search
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-[#D8F3DC]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#E76F00] mb-2">Why Choose Us</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1B1B1B]">World-Class Amenities</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="bg-white rounded-xl p-6 text-center shadow-sm border border-black/5 hover:shadow-md transition-shadow">
                <div className="flex justify-center mb-3">{f.icon}</div>
                <h3 className="font-bold text-[#1B1B1B] mb-1">{f.title}</h3>
                <p className="text-sm text-[#6B7280]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#E76F00] mb-1">Our Rooms</p>
              <h2 className="text-3xl font-bold text-[#1B1B1B]">Featured Accommodations</h2>
            </div>
            <Link to="/rooms" className="flex items-center gap-1 text-[#2D6A4F] font-semibold text-sm hover:underline" data-testid="view-all-rooms-link">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {rooms.length > 0 ? rooms.map(r => <RoomCard key={r._id} room={r} />) : (
              [...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-xl h-72 animate-pulse" />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {feedback.length > 0 && (
        <section className="py-16 px-4 bg-[#FFF3E0]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#E76F00] mb-1">Guest Reviews</p>
              <h2 className="text-3xl font-bold text-[#1B1B1B]">What Our Guests Say</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {feedback.map(f => <TestimonialCard key={f._id} fb={f} />)}
            </div>
          </div>
        </section>
      )}

      {/* Contact Strip */}
      <section className="bg-[#2D6A4F] text-white py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center gap-2">
            <MapPin className="h-6 w-6 text-[#E76F00]" />
            <p className="font-semibold">Location</p>
            <p className="text-white/70 text-sm">123 Luxury Lane, Mumbai, Maharashtra 400001</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Phone className="h-6 w-6 text-[#E76F00]" />
            <p className="font-semibold">Phone</p>
            <p className="text-white/70 text-sm">+91 98765 43210</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Mail className="h-6 w-6 text-[#E76F00]" />
            <p className="font-semibold">Email</p>
            <p className="text-white/70 text-sm">info@grandstayhotel.com</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1B1B1B] text-white/60 text-center text-sm py-6 px-4">
        <p>© {new Date().getFullYear()} Grand Stay Hotel. All rights reserved.</p>
      </footer>
    </div>
  );
}
