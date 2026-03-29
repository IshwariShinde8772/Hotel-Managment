import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/bookings';
import { Search, Download } from 'lucide-react';

function formatDate(s) { return s ? new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; }
function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a); }

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
  checked_in: 'bg-green-100 text-green-700', checked_out: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700'
};

export default function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.list({ search, status: statusFilter, page, limit });
      setBookings(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [page, statusFilter]);

  const exportCSV = () => {
    const headers = ['Guest,Phone,Room,Category,Check-in,Check-out,Nights,Amount,GST,Total,Status,Payment'];
    const rows = bookings.map(b =>
      `${b.customer_name},${b.customer_phone},${b.room_number},${b.room_category},${formatDate(b.check_in)},${formatDate(b.check_out)},${b.nights},${b.total_fare},${b.gst_amount},${b.total_amount},${b.status},${b.payment_status}`
    );
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'bookings.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">All Bookings</h1>
        <button onClick={exportCSV} className="flex items-center gap-2 bg-[#2D6A4F] hover:bg-[#1e4d39] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors" data-testid="export-csv-button">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetch()}
            placeholder="Search guest, room..."
            className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            data-testid="bookings-search-input" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
          data-testid="bookings-status-filter">
          <option value="">All Status</option>
          {['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map(s => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        <button onClick={fetch} className="bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2.5 rounded-lg text-sm font-semibold" data-testid="search-bookings-button">Search</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Guest', 'Room', 'Check-in', 'Check-out', 'Nights', 'Total', 'Status', 'Payment', 'Booked By'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_, i) => <tr key={i}><td colSpan={9} className="px-4 py-3"><div className="h-5 bg-gray-200 rounded animate-pulse" /></td></tr>) :
              bookings.map(b => (
                <tr key={b._id} className="hover:bg-gray-50" data-testid={`all-booking-${b._id}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#1B1B1B]">{b.customer_name || 'Guest'}</p>
                    <p className="text-xs text-[#6B7280]">{b.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">{b.room_number} <span className="text-xs text-[#6B7280]">({b.room_category})</span></td>
                  <td className="px-4 py-3 text-[#6B7280] whitespace-nowrap">{formatDate(b.check_in)}</td>
                  <td className="px-4 py-3 text-[#6B7280] whitespace-nowrap">{formatDate(b.check_out)}</td>
                  <td className="px-4 py-3">{b.nights}</td>
                  <td className="px-4 py-3 font-medium text-[#E76F00]">{formatCurrency(b.total_amount)}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100'}`}>{b.status?.replace('_', ' ')}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${b.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{b.payment_status}</span></td>
                  <td className="px-4 py-3 text-[#6B7280] capitalize">{b.booked_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && bookings.length === 0 && <div className="text-center py-10 text-[#6B7280]">No bookings found</div>}
        </div>
        {total > limit && (
          <div className="p-4 border-t border-gray-100 flex justify-between items-center text-sm">
            <span className="text-[#6B7280]">Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50">Prev</button>
              <button disabled={page * limit >= total} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
