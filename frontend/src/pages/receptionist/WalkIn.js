import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/bookings';
import { roomsApi } from '../../api/rooms';
import { CheckCircle, AlertCircle } from 'lucide-react';

function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a); }

export default function WalkIn() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    customer_name: '', customer_phone: '', room_id: '',
    check_in: '', check_out: '', guests: 1, payment_method: 'cash', special_requests: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    roomsApi.list({ limit: 100 }).then(r => setRooms(r.data.data || [])).catch(() => {});
  }, []);

  const selectedRoom = rooms.find(r => r._id === form.room_id);
  const nights = form.check_in && form.check_out
    ? Math.max(0, Math.floor((new Date(form.check_out) - new Date(form.check_in)) / (1000 * 60 * 60 * 24)))
    : 0;
  const farePerNight = selectedRoom ? parseFloat(selectedRoom.base_price) : 0;
  const totalFare = farePerNight * nights;
  const gst = totalFare * 0.12;
  const total = totalFare + gst;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.customer_name || !form.customer_phone || !form.room_id || !form.check_in || !form.check_out) {
      setError('Please fill all required fields');
      return;
    }
    if (nights < 1) { setError('Check-out must be after check-in'); return; }
    setLoading(true);
    try {
      const res = await bookingsApi.walkIn({
        ...form,
        check_in: new Date(form.check_in).toISOString(),
        check_out: new Date(form.check_out).toISOString(),
        guests: parseInt(form.guests)
      });
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || 'Walk-in booking failed');
    }
    setLoading(false);
  };

  if (result) return (
    <div className="max-w-md">
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <CheckCircle className="h-16 w-16 text-[#2D6A4F] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#1B1B1B] mb-2">Walk-in Booking Created!</h2>
        <p className="text-[#6B7280] mb-1">Bill Number: <strong className="text-[#E76F00]">{result.bill_number}</strong></p>
        <p className="text-[#6B7280] mb-4">Booking ID: <strong>{result.data._id}</strong></p>
        <button onClick={() => { setResult(null); setForm({ customer_name: '', customer_phone: '', room_id: '', check_in: '', check_out: '', guests: 1, payment_method: 'cash', special_requests: '' }); }}
          className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors"
          data-testid="new-walkin-button">
          New Walk-in
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Walk-in Booking</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6">
            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-5 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Guest Name *</label>
                  <input required value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="walkin-name-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Phone *</label>
                  <input required value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="walkin-phone-input" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Room *</label>
                <select required value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="walkin-room-select">
                  <option value="">Select a room</option>
                  {rooms.filter(r => r.is_active).map(r => (
                    <option key={r._id} value={r._id}>Room {r.room_number} — {r.category} (₹{r.base_price?.toLocaleString('en-IN')}/night, Capacity: {r.capacity})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Check-In *</label>
                  <input type="date" required value={form.check_in} min={new Date().toISOString().split('T')[0]}
                    onChange={e => setForm({ ...form, check_in: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="walkin-checkin-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Check-Out *</label>
                  <input type="date" required value={form.check_out} min={form.check_in || new Date().toISOString().split('T')[0]}
                    onChange={e => setForm({ ...form, check_out: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="walkin-checkout-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Guests</label>
                  <input type="number" min="1" max="10" value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="walkin-guests-input" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Payment Method</label>
                <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="walkin-payment-select">
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="online">Online Transfer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Special Requests</label>
                <textarea rows={2} value={form.special_requests} onChange={e => setForm({ ...form, special_requests: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                  data-testid="walkin-requests-input" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60"
                data-testid="walkin-submit-button">
                {loading ? 'Creating Booking...' : 'Create Walk-in Booking'}
              </button>
            </form>
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-black/5 p-5 sticky top-24">
            <h3 className="font-bold text-[#1B1B1B] mb-4">Booking Summary</h3>
            {selectedRoom ? (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-[#6B7280]">Room</span><span className="font-medium">{selectedRoom.room_number} ({selectedRoom.category})</span></div>
                <div className="flex justify-between"><span className="text-[#6B7280]">Nights</span><span className="font-medium">{nights}</span></div>
                <div className="flex justify-between"><span className="text-[#6B7280]">Rate/Night</span><span>{formatCurrency(farePerNight)}</span></div>
                <div className="flex justify-between"><span className="text-[#6B7280]">Subtotal</span><span>{formatCurrency(totalFare)}</span></div>
                <div className="flex justify-between"><span className="text-[#6B7280]">GST (12%)</span><span>{formatCurrency(gst)}</span></div>
                <div className="flex justify-between font-bold text-[#E76F00] text-base border-t pt-3">
                  <span>Total</span><span>{formatCurrency(total)}</span>
                </div>
              </div>
            ) : (
              <p className="text-[#6B7280] text-sm text-center py-4">Select a room to see summary</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
