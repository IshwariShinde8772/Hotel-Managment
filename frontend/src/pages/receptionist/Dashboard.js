import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/bookings';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarX, BedDouble, UserPlus } from 'lucide-react';

function StatCard({ label, value, icon, color }) {
  return (
    <div className={`bg-white rounded-xl p-5 shadow-sm border border-black/5 border-l-4 ${color} flex items-center gap-4`}>
      <div className="p-3 bg-gray-50 rounded-lg">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-[#1B1B1B]">{value}</p>
        <p className="text-sm text-[#6B7280]">{label}</p>
      </div>
    </div>
  );
}

export default function ReceptionistDashboard() {
  const [stats, setStats] = useState({ checkins: 0, checkouts: 0, occupied: 0 });
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    bookingsApi.today().then(r => setStats(r.data.data)).catch(() => {});
    bookingsApi.list({ limit: 8 }).then(r => setRecentBookings(r.data.data || [])).catch(() => {});
  }, []);

  const STATUS_COLORS = {
    pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
    checked_in: 'bg-green-100 text-green-700', checked_out: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-100 text-red-700'
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Reception Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        <StatCard label="Today's Check-ins" value={stats.checkins} icon={<CalendarCheck className="h-6 w-6 text-[#2D6A4F]" />} color="border-l-[#2D6A4F]" />
        <StatCard label="Today's Check-outs" value={stats.checkouts} icon={<CalendarX className="h-6 w-6 text-[#E76F00]" />} color="border-l-[#E76F00]" />
        <StatCard label="Currently Occupied" value={stats.occupied} icon={<BedDouble className="h-6 w-6 text-blue-500" />} color="border-l-blue-500" />
      </div>

      <div className="flex gap-3 mb-6">
        <Link to="/receptionist/walkin" className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors" data-testid="quick-walkin">
          <UserPlus className="h-4 w-4" /> Walk-in Booking
        </Link>
        <Link to="/receptionist/bill" className="flex items-center gap-2 bg-[#2D6A4F] hover:bg-[#1e4d39] text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors" data-testid="quick-bill">
          Generate Bill
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-black/5">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-bold text-[#1B1B1B]">Recent Bookings</h2>
          <Link to="/receptionist/bookings" className="text-sm text-[#2D6A4F] hover:underline font-medium">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Guest', 'Room', 'Check-in', 'Check-out', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentBookings.map(b => (
                <tr key={b._id} className="hover:bg-gray-50" data-testid={`recent-booking-${b._id}`}>
                  <td className="px-4 py-3 font-medium text-[#1B1B1B]">{b.customer_name || 'Guest'}</td>
                  <td className="px-4 py-3">{b.room_number} <span className="text-[#6B7280] text-xs">({b.room_category})</span></td>
                  <td className="px-4 py-3 text-[#6B7280]">{b.check_in ? new Date(b.check_in).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{b.check_out ? new Date(b.check_out).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100'}`}>{b.status?.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Link to="/receptionist/bookings" className="text-[#2D6A4F] text-xs font-medium hover:underline">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentBookings.length === 0 && <div className="text-center py-8 text-[#6B7280]">No bookings yet</div>}
        </div>
      </div>
    </div>
  );
}
