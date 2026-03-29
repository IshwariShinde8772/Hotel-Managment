import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/bookings';
import { Search, LogIn, LogOut, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function formatDate(s) { return s ? new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; }
function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a); }

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
  checked_in: 'bg-green-100 text-green-700', checked_out: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700'
};

export default function ReceptionistBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.list({ search, status: statusFilter, limit: 50 });
      setBookings(res.data.data || []);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, []);

  const doAction = async (action, id) => {
    setActionLoading(id + action);
    setMsg('');
    try {
      if (action === 'checkin') await bookingsApi.checkIn(id);
      if (action === 'checkout') await bookingsApi.checkOut(id);
      setMsg(`${action === 'checkin' ? 'Check-in' : 'Check-out'} successful`);
      fetchBookings();
    } catch (e) {
      setMsg(e.response?.data?.detail || 'Action failed');
    }
    setActionLoading(null);
  };

  const downloadBill = async (bookingId) => {
    try {
      const res = await bookingsApi.getBill(bookingId);
      const bill = res.data.data;
      const doc = new jsPDF();
      doc.setFontSize(18); doc.setTextColor('#2D6A4F');
      doc.text(bill.hotel_name || 'Panchavati Hotel, Nashik', 20, 22);
      doc.setFontSize(10); doc.setTextColor('#6B7280');
      if (bill.hotel_address) doc.text(bill.hotel_address, 20, 30);
      doc.setFontSize(14); doc.setTextColor('#E76F00');
      doc.text('INVOICE', 150, 22);
      doc.setFontSize(10); doc.setTextColor('#1B1B1B');
      doc.text(`Bill: ${bill.bill_number}`, 150, 30);
      doc.text(`Date: ${formatDate(bill.generated_at)}`, 150, 37);
      doc.line(20, 44, 190, 44);
      doc.text(`Guest: ${bill.cust_name}  |  Phone: ${bill.cust_phone}`, 20, 52);
      autoTable(doc, {
        startY: 60,
        head: [['Item', 'Details']],
        body: [
          ['Room No.', bill.room_number], ['Category', bill.category],
          ['Check-In', formatDate(bill.check_in)], ['Check-Out', formatDate(bill.check_out)],
          ['Nights', bill.nights], ['Rate/Night', formatCurrency(bill.fare_per_night)],
          ['Subtotal', formatCurrency(bill.total_fare)],
          [`GST (${bill.gst_percent}%)`, formatCurrency(bill.gst_amount)],
          ['TOTAL', formatCurrency(bill.total_amount)]
        ],
        headStyles: { fillColor: [45, 106, 79] }
      });
      const y = doc.lastAutoTable.finalY + 15;
      doc.setFontSize(11); doc.setTextColor('#2D6A4F');
      doc.text('Thank you for choosing Panchavati Hotel, Nashik!', 105, y, { align: 'center' });
      doc.save(`${bill.bill_number}.pdf`);
    } catch (e) { setMsg('Failed to generate bill'); }
  };

  const filtered = bookings.filter(b =>
    (!search || [b.customer_name, b.customer_phone, b.room_number].some(v => v?.toLowerCase().includes(search.toLowerCase()))) &&
    (!statusFilter || b.status === statusFilter)
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Bookings Management</h1>

      {msg && <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${msg.includes('success') || msg.includes('successful') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>}

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, phone, room..."
            className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            data-testid="booking-search-input" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
          data-testid="booking-status-filter">
          <option value="">All Status</option>
          {['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map(s => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        <button onClick={fetchBookings} className="bg-[#2D6A4F] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#1e4d39]" data-testid="refresh-bookings-button">Refresh</button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Guest', 'Room', 'Check-in', 'Check-out', 'Amount', 'Status', 'Payment', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-5 bg-gray-200 rounded animate-pulse" /></td></tr>
              )) : filtered.map(b => (
                <tr key={b._id} className="hover:bg-gray-50" data-testid={`booking-row-${b._id}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#1B1B1B]">{b.customer_name || 'Guest'}</p>
                    <p className="text-xs text-[#6B7280]">{b.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">{b.room_number} <span className="text-xs text-[#6B7280]">({b.room_category})</span></td>
                  <td className="px-4 py-3 text-[#6B7280] whitespace-nowrap">{formatDate(b.check_in)}</td>
                  <td className="px-4 py-3 text-[#6B7280] whitespace-nowrap">{formatDate(b.check_out)}</td>
                  <td className="px-4 py-3 font-medium text-[#E76F00]">{formatCurrency(b.total_amount)}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100'}`}>{b.status?.replace('_', ' ')}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${b.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{b.payment_status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {b.status === 'confirmed' && (
                        <button onClick={() => doAction('checkin', b._id)} disabled={actionLoading === b._id + 'checkin'}
                          className="flex items-center gap-1 bg-[#2D6A4F] text-white px-2 py-1 rounded text-xs hover:bg-[#1e4d39] transition-colors disabled:opacity-60"
                          data-testid={`checkin-${b._id}`}>
                          <LogIn className="h-3 w-3" /> In
                        </button>
                      )}
                      {b.status === 'checked_in' && (
                        <button onClick={() => doAction('checkout', b._id)} disabled={actionLoading === b._id + 'checkout'}
                          className="flex items-center gap-1 bg-[#E76F00] text-white px-2 py-1 rounded text-xs hover:bg-[#C45E00] transition-colors disabled:opacity-60"
                          data-testid={`checkout-${b._id}`}>
                          <LogOut className="h-3 w-3" /> Out
                        </button>
                      )}
                      <button onClick={() => downloadBill(b._id)}
                        className="flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs hover:bg-gray-200 transition-colors"
                        data-testid={`bill-${b._id}`}>
                        <FileText className="h-3 w-3" /> Bill
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && <div className="text-center py-10 text-[#6B7280]">No bookings found</div>}
        </div>
      </div>
    </div>
  );
}
