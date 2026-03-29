import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { roomsApi } from '../../api/rooms';
import { bookingsApi } from '../../api/bookings';
import { useAuth } from '../../store/authStore';
import Navbar from '../../components/common/Navbar';
import { useLanguage } from '../../contexts/LanguageContext';
import { Users, MapPin, ChevronLeft, ChevronRight, AlertCircle, CheckCircle } from 'lucide-react';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function calcNights(ci, co) {
  if (!ci || !co) return 0;
  const diff = new Date(co) - new Date(ci);
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export default function RoomDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [booking, setBooking] = useState({
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: 1,
    special_requests: '',
    payment_method: 'online'
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    roomsApi.get(id, { check_in: booking.checkIn, check_out: booking.checkOut })
      .then(r => { setRoom(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const nights = calcNights(booking.checkIn, booking.checkOut);
  const farePerNight = room?.effective_price || room?.base_price || 0;
  const totalFare = farePerNight * nights;
  const gstPct = 12;
  const gstAmt = totalFare * gstPct / 100;
  const total = totalFare + gstAmt;

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/rooms/${id}` } } });
      return;
    }
    if (!booking.checkIn || !booking.checkOut) {
      setBookingError(t('booking_error_dates'));
      return;
    }
    if (nights < 1) {
      setBookingError(t('booking_error_checkout'));
      return;
    }
    setBookingError('');
    setBookingLoading(true);
    try {
      const res = await bookingsApi.create({
        room_id: id,
        check_in: new Date(booking.checkIn).toISOString(),
        check_out: new Date(booking.checkOut).toISOString(),
        guests: booking.guests,
        special_requests: booking.special_requests,
        payment_method: booking.payment_method
      });
      const bookingId = res.data.data._id;
      if (booking.payment_method === 'online') {
        await bookingsApi.verifyPayment({ booking_id: bookingId });
      }
      setBookingSuccess({ bookingId, amount: res.data.amount });
    } catch (err) {
      setBookingError(err.response?.data?.detail || t('booking_error_failed'));
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-80 bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 h-64 bg-gray-200 rounded-xl" />
            <div className="h-64 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!room) return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="text-center py-20 text-[#6B7280]">{t('detail_not_found')}</div>
    </div>
  );

  if (bookingSuccess) return (
    <div className="min-h-screen bg-[#D8F3DC]">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-[#2D6A4F]" />
          </div>
          <h2 className="text-2xl font-bold text-[#1B1B1B] mb-2">{t('booking_success_title')}</h2>
          <p className="text-[#6B7280] mb-2">
            {t('booking_success_id')} <strong>{bookingSuccess.bookingId}</strong>
          </p>
          <p className="text-[#6B7280] mb-6">
            {t('booking_success_paid')} <strong className="text-[#E76F00]">{formatCurrency(bookingSuccess.amount)}</strong>
          </p>
          <button
            onClick={() => navigate('/my-bookings')}
            className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors"
            data-testid="view-my-bookings-button">
            {t('booking_view_bookings')}
          </button>
        </div>
      </div>
    </div>
  );

  const images = room.images?.length > 0
    ? room.images
    : ['https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=800'];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Image Carousel */}
        <div className="relative h-64 sm:h-80 lg:h-96 rounded-2xl overflow-hidden mb-8 bg-gray-100" data-testid="room-carousel">
          <img src={images[imgIdx]} alt={`Room ${room.room_number}`} className="w-full h-full object-cover" />
          {images.length > 1 && (
            <>
              <button
                onClick={() => setImgIdx((imgIdx - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                data-testid="prev-image">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setImgIdx((imgIdx + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                data-testid="next-image">
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`w-2 h-2 rounded-full transition-colors ${i === imgIdx ? 'bg-white' : 'bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
          <div className="absolute top-4 left-4">
            <span className="bg-[#2D6A4F] text-white px-3 py-1 rounded-full text-sm font-medium">{room.category}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Room Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1B1B1B]">
                {t('detail_room_prefix')} {room.room_number}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-[#6B7280]">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" /> {t('room_capacity')}: {room.capacity}
                </span>
                {room.floor && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" /> {t('room_floor')} {room.floor}
                  </span>
                )}
              </div>
            </div>

            {room.description && (
              <p className="text-[#6B7280] leading-relaxed">{room.description}</p>
            )}

            <div>
              <h3 className="font-bold text-[#1B1B1B] mb-3">{t('detail_amenities')}</h3>
              <div className="flex flex-wrap gap-2">
                {room.amenities?.map(a => (
                  <span key={a} className="bg-[#D8F3DC] text-[#2D6A4F] text-sm px-3 py-1 rounded-full">{a}</span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-[#1B1B1B] mb-2">{t('detail_pricing')}</h3>
              <div className="bg-[#FFF3E0] rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B7280]">{t('detail_base_rate')}</span>
                  <span className="font-semibold">{formatCurrency(room.base_price)}{t('room_per_night')}</span>
                </div>
                {room.seasonal_price && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#6B7280]">{t('detail_seasonal_rate')}</span>
                    <span className="font-semibold text-[#E76F00]">{formatCurrency(room.seasonal_price)}{t('room_per_night')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg border border-black/5 p-6 sticky top-24">
              <h3 className="font-bold text-[#1B1B1B] text-lg mb-4">{t('detail_book_heading')}</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">{t('detail_checkin_label')} *</label>
                  <input type="date" value={booking.checkIn} min={new Date().toISOString().split('T')[0]}
                    onChange={e => setBooking({ ...booking, checkIn: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="booking-checkin" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">{t('detail_checkout_label')} *</label>
                  <input type="date" value={booking.checkOut} min={booking.checkIn || new Date().toISOString().split('T')[0]}
                    onChange={e => setBooking({ ...booking, checkOut: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="booking-checkout" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">{t('detail_guests_label')}</label>
                  <input type="number" min="1" max={room.capacity} value={booking.guests}
                    onChange={e => setBooking({ ...booking, guests: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="booking-guests" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">{t('detail_payment_label')}</label>
                  <select value={booking.payment_method}
                    onChange={e => setBooking({ ...booking, payment_method: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="booking-payment-method">
                    <option value="online">{t('detail_payment_online')}</option>
                    <option value="cash">{t('detail_payment_cash')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">{t('detail_special_req')}</label>
                  <textarea rows={2} value={booking.special_requests}
                    onChange={e => setBooking({ ...booking, special_requests: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                    placeholder={t('detail_special_req_placeholder')}
                    data-testid="booking-special-requests" />
                </div>

                {nights > 0 && (
                  <div className="bg-[#D8F3DC] rounded-xl p-3 space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#6B7280]">
                      <span>{formatCurrency(farePerNight)} × {nights} {t('detail_nights')}</span>
                      <span>{formatCurrency(totalFare)}</span>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>{t('detail_gst')}</span>
                      <span>{formatCurrency(gstAmt)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#1B1B1B] border-t border-[#2D6A4F]/20 pt-1.5">
                      <span>{t('detail_total')}</span>
                      <span className="text-[#E76F00]">{formatCurrency(total)}</span>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2 text-sm" data-testid="booking-error">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {bookingError}
                  </div>
                )}

                <button
                  onClick={handleBook}
                  disabled={bookingLoading}
                  className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60"
                  data-testid="book-now-button">
                  {bookingLoading
                    ? t('detail_processing')
                    : isAuthenticated
                      ? t('detail_confirm_btn')
                      : t('detail_login_to_book')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
