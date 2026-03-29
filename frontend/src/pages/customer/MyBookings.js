import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/bookings';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Calendar, Download, X, AlertCircle } from 'lucide-react';

function formatDate(str) {
  if (!str) return '-';
  return new Date(str).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  checked_in: 'bg-green-100 text-green-700',
  checked_out: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700'
};

function downloadBillPDF(bill) {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.setTextColor('#2D6A4F');
  doc.text(bill.hotel_name || 'Panchavati Hotel, Nashik', 20, 25);
  doc.setFontSize(10);
  doc.setTextColor('#6B7280');
  if (bill.hotel_address) doc.text(bill.hotel_address, 20, 32);
  if (bill.hotel_phone) doc.text(bill.hotel_phone, 20, 38);
  doc.setFontSize(14);
  doc.setTextColor('#E76F00');
  doc.text('INVOICE', 150, 25);
  doc.setFontSize(10);
  doc.setTextColor('#1B1B1B');
  doc.text(`Bill No: ${bill.bill_number}`, 150, 32);
  doc.text(`Date: ${formatDate(bill.generated_at)}`, 150, 38);
  doc.line(20, 45, 190, 45);
  doc.text('Guest Details', 20, 52);
  doc.text(`Name: ${bill.cust_name}`, 20, 58);
  doc.text(`Phone: ${bill.cust_phone}`, 20, 64);
  autoTable(doc, {
    startY: 75,
    head: [['Description', 'Details']],
    body: [
      ['Room Number', bill.room_number],
      ['Category', bill.category],
      ['Check-In', formatDate(bill.check_in)],
      ['Check-Out', formatDate(bill.check_out)],
      ['Nights', bill.nights],
      ['Rate per Night', formatCurrency(bill.fare_per_night)],
      ['Total Fare', formatCurrency(bill.total_fare)],
      [`GST (${bill.gst_percent}%)`, formatCurrency(bill.gst_amount)],
      ['GRAND TOTAL', formatCurrency(bill.total_amount)]
    ],
    headStyles: { fillColor: [45, 106, 79] },
    styles: { fontSize: 10 }
  });
  const finalY = doc.lastAutoTable.finalY + 20;
  doc.setFontSize(11);
  doc.setTextColor('#2D6A4F');
  doc.text('Thank you for staying with us!', 105, finalY, { align: 'center' });
  doc.save(`${bill.bill_number}.pdf`);
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [cancelId, setCancelId] = useState(null);
  const [billLoading, setBillLoading] = useState(null);

  useEffect(() => {
    bookingsApi.myBookings().then(r => { setBookings(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const now = new Date();
  const filtered = bookings.filter(b => {
    if (tab === 'upcoming') return ['pending', 'confirmed', 'checked_in'].includes(b.status);
    if (tab === 'past') return b.status === 'checked_out';
    if (tab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  const handleCancel = async (id) => {
    try {
      await bookingsApi.cancel(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      setCancelId(null);
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to cancel');
    }
  };

  const handleBill = async (bookingId) => {
    setBillLoading(bookingId);
    try {
      const res = await bookingsApi.getBill(bookingId);
      downloadBillPDF(res.data.data);
    } catch (e) {
      alert('Failed to generate bill');
    } finally {
      setBillLoading(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">My Bookings</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
        {['upcoming', 'past', 'cancelled'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-white text-[#2D6A4F] shadow-sm' : 'text-[#6B7280] hover:text-[#1B1B1B]'}`}
            data-testid={`tab-${t}`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-[#6B7280]">
          <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No {tab} bookings</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(b => (
            <div key={b._id} className="bg-white rounded-xl shadow-sm border border-black/5 border-l-4 border-l-[#2D6A4F] p-5" data-testid={`booking-card-${b._id}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-[#1B1B1B]">Room {b.room_number} — {b.room_category}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-600'}`}>{b.status.replace('_', ' ')}</span>
                  </div>
                  <div className="text-sm text-[#6B7280] space-y-0.5">
                    <p>Check-in: <strong className="text-[#1B1B1B]">{formatDate(b.check_in)}</strong> → Check-out: <strong className="text-[#1B1B1B]">{formatDate(b.check_out)}</strong></p>
                    <p>{b.nights} nights · {b.guests} guests · <span className="font-semibold text-[#E76F00]">{formatCurrency(b.total_amount)}</span></p>
                    <p className={`text-xs ${b.payment_status === 'paid' ? 'text-green-600' : 'text-orange-600'}`}>Payment: {b.payment_status}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  {(b.status === 'checked_out' || b.payment_status === 'paid') && (
                    <button onClick={() => handleBill(b._id)} disabled={billLoading === b._id}
                      className="flex items-center gap-1.5 bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm px-3 py-2 rounded-lg transition-colors disabled:opacity-60"
                      data-testid={`download-bill-${b._id}`}>
                      <Download className="h-4 w-4" /> {billLoading === b._id ? 'Generating...' : 'Bill'}
                    </button>
                  )}
                  {['pending', 'confirmed'].includes(b.status) && (
                    <button onClick={() => setCancelId(b._id)}
                      className="flex items-center gap-1.5 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
                      data-testid={`cancel-booking-${b._id}`}>
                      <X className="h-4 w-4" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirm Modal */}
      {cancelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-center mb-2">Cancel Booking?</h3>
            <p className="text-sm text-[#6B7280] text-center mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setCancelId(null)} className="flex-1 border border-gray-300 py-2 rounded-lg text-sm font-medium hover:bg-gray-50" data-testid="cancel-modal-no">No, Keep It</button>
              <button onClick={() => handleCancel(cancelId)} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium" data-testid="cancel-modal-yes">Yes, Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
