import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../../api/bookings';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Search, Download, Eye } from 'lucide-react';

function formatDate(s) { return s ? new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; }
function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a); }

export default function BillGenerator() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedBill, setSelectedBill] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    bookingsApi.list({ limit: 100 }).then(r => setBookings(r.data.data || [])).catch(() => {});
  }, []);

  const loadBill = async (bookingId) => {
    setLoading(true);
    try {
      const res = await bookingsApi.getBill(bookingId);
      setSelectedBill(res.data.data);
    } catch (e) { alert('Failed to load bill'); }
    setLoading(false);
  };

  const downloadPDF = (bill) => {
    const doc = new jsPDF();
    doc.setFontSize(20); doc.setTextColor('#2D6A4F');
    doc.text(bill.hotel_name || 'Panchavati Hotel, Nashik', 105, 20, { align: 'center' });
    doc.setFontSize(10); doc.setTextColor('#6B7280');
    if (bill.hotel_address) doc.text(bill.hotel_address, 105, 27, { align: 'center' });
    if (bill.hotel_phone) doc.text(bill.hotel_phone, 105, 33, { align: 'center' });
    doc.setFontSize(16); doc.setTextColor('#E76F00');
    doc.text('TAX INVOICE', 105, 45, { align: 'center' });
    doc.setFontSize(10); doc.setTextColor('#1B1B1B');
    doc.text(`Invoice No: ${bill.bill_number}`, 20, 55);
    doc.text(`Date: ${formatDate(bill.generated_at)}`, 140, 55);
    doc.line(20, 60, 190, 60);
    doc.text('Billed To:', 20, 68);
    doc.setFont(undefined, 'bold');
    doc.text(bill.cust_name, 20, 74);
    doc.setFont(undefined, 'normal');
    doc.text(`Phone: ${bill.cust_phone}`, 20, 80);
    autoTable(doc, {
      startY: 88,
      head: [['Description', 'Amount']],
      body: [
        [`Room ${bill.room_number} (${bill.category})`, ''],
        [`Check-In: ${formatDate(bill.check_in)}  →  Check-Out: ${formatDate(bill.check_out)}`, ''],
        [`Rate: ${formatCurrency(bill.fare_per_night)} × ${bill.nights} nights`, formatCurrency(bill.total_fare)],
        [`GST @ ${bill.gst_percent}%`, formatCurrency(bill.gst_amount)],
        ['', ''],
        ['GRAND TOTAL', formatCurrency(bill.total_amount)]
      ],
      headStyles: { fillColor: [45, 106, 79], fontSize: 11 },
      styles: { fontSize: 10 },
      columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
      didParseCell: (data) => {
        if (data.row.index === 5) {
          data.cell.styles.fillColor = [255, 243, 224];
          data.cell.styles.textColor = [231, 111, 0];
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fontSize = 12;
        }
      }
    });
    const finalY = doc.lastAutoTable.finalY + 20;
    doc.setFontSize(11); doc.setTextColor('#2D6A4F');
    doc.text('Thank you for staying at Panchavati Hotel, Nashik!', 105, finalY, { align: 'center' });
    doc.setFontSize(9); doc.setTextColor('#6B7280');
    doc.text('This is a computer generated invoice.', 105, finalY + 6, { align: 'center' });
    doc.save(`${bill.bill_number}.pdf`);
  };

  const filtered = bookings.filter(b =>
    !search || [b.customer_name, b.customer_phone, b.room_number].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Bill Generator</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Selector */}
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-5">
          <h2 className="font-bold text-[#1B1B1B] mb-4">Select Booking</h2>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search guest / room..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              data-testid="bill-search-input" />
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filtered.slice(0, 20).map(b => (
              <button key={b._id} onClick={() => loadBill(b._id)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${selectedBill?.booking_id === b._id ? 'border-[#2D6A4F] bg-[#D8F3DC]' : 'border-gray-200 hover:bg-gray-50'}`}
                data-testid={`select-booking-${b._id}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-sm text-[#1B1B1B]">{b.customer_name || 'Guest'}</p>
                    <p className="text-xs text-[#6B7280]">Room {b.room_number} · {b.room_category}</p>
                  </div>
                  <span className="text-xs font-medium text-[#E76F00]">{formatCurrency(b.total_amount)}</span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <p className="text-center text-[#6B7280] py-6 text-sm">No bookings found</p>}
          </div>
        </div>

        {/* Bill Preview */}
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-5">
          <h2 className="font-bold text-[#1B1B1B] mb-4">Bill Preview</h2>
          {loading && <div className="animate-pulse space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-6 bg-gray-200 rounded" />)}</div>}
          {!loading && !selectedBill && (
            <div className="text-center py-16 text-[#6B7280]">
              <Eye className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Select a booking to preview bill</p>
            </div>
          )}
          {selectedBill && (
            <div>
              <div className="border rounded-xl p-4 mb-4 space-y-2 text-sm">
                <div className="text-center border-b pb-3 mb-3">
                  <p className="font-bold text-[#2D6A4F] text-lg">{selectedBill.hotel_name}</p>
                  <p className="text-xs text-[#6B7280]">{selectedBill.hotel_address}</p>
                  <p className="text-xs font-semibold text-[#E76F00] mt-1">TAX INVOICE · {selectedBill.bill_number}</p>
                </div>
                <div className="grid grid-cols-2 gap-y-1.5">
                  <span className="text-[#6B7280]">Guest:</span><span className="font-medium">{selectedBill.cust_name}</span>
                  <span className="text-[#6B7280]">Phone:</span><span>{selectedBill.cust_phone}</span>
                  <span className="text-[#6B7280]">Room:</span><span>{selectedBill.room_number} ({selectedBill.category})</span>
                  <span className="text-[#6B7280]">Check-in:</span><span>{formatDate(selectedBill.check_in)}</span>
                  <span className="text-[#6B7280]">Check-out:</span><span>{formatDate(selectedBill.check_out)}</span>
                  <span className="text-[#6B7280]">Nights:</span><span>{selectedBill.nights}</span>
                </div>
                <div className="border-t mt-3 pt-3 space-y-1">
                  <div className="flex justify-between"><span className="text-[#6B7280]">Subtotal</span><span>{formatCurrency(selectedBill.total_fare)}</span></div>
                  <div className="flex justify-between"><span className="text-[#6B7280]">GST ({selectedBill.gst_percent}%)</span><span>{formatCurrency(selectedBill.gst_amount)}</span></div>
                  <div className="flex justify-between font-bold text-[#E76F00] text-base border-t pt-2">
                    <span>Total</span><span>{formatCurrency(selectedBill.total_amount)}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => downloadPDF(selectedBill)}
                className="w-full flex items-center justify-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors"
                data-testid="download-bill-pdf-button">
                <Download className="h-4 w-4" /> Download PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
