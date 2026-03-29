import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { roomsApi } from '../../api/rooms';
import Navbar from '../../components/common/Navbar';
import { useLanguage } from '../../contexts/LanguageContext';
import { Users, SlidersHorizontal, X } from 'lucide-react';

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export default function Rooms() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: searchParams.get('guests') || '',
    min_price: '',
    max_price: ''
  });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const fetchRooms = async (f = filters) => {
    setLoading(true);
    try {
      const params = {};
      if (f.category) params.category = f.category;
      if (f.checkIn) params.check_in = f.checkIn;
      if (f.checkOut) params.check_out = f.checkOut;
      if (f.guests) params.guests = f.guests;
      if (f.min_price) params.min_price = f.min_price;
      if (f.max_price) params.max_price = f.max_price;
      const res = await roomsApi.list(params);
      setRooms(res.data.data || []);
    } catch (e) {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRooms(); }, []);

  const applyFilters = (e) => {
    e.preventDefault();
    fetchRooms(filters);
    setFiltersOpen(false);
  };

  const clearFilters = () => {
    const reset = { category: '', checkIn: '', checkOut: '', guests: '', min_price: '', max_price: '' };
    setFilters(reset);
    fetchRooms(reset);
  };

  const categories = ['Standard', 'Deluxe', 'Suite', 'Family', 'Presidential'];

  const FilterPanel = () => (
    <form onSubmit={applyFilters} className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-[#1B1B1B] mb-2">{t('filter_checkin')}</label>
        <input type="date" value={filters.checkIn} min={new Date().toISOString().split('T')[0]}
          onChange={e => setFilters({ ...filters, checkIn: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
          data-testid="filter-checkin" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1B1B1B] mb-2">{t('filter_checkout')}</label>
        <input type="date" value={filters.checkOut} min={filters.checkIn || new Date().toISOString().split('T')[0]}
          onChange={e => setFilters({ ...filters, checkOut: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
          data-testid="filter-checkout" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1B1B1B] mb-2">{t('filter_category')}</label>
        <div className="space-y-2">
          {['', ...categories].map((cat) => (
            <label key={cat} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="category" value={cat} checked={filters.category === cat}
                onChange={() => setFilters({ ...filters, category: cat })}
                className="accent-[#2D6A4F]" />
              <span className="text-sm">{cat || t('filter_all_categories')}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1B1B1B] mb-2">{t('filter_guests')}</label>
        <input type="number" min="1" max="10" value={filters.guests}
          onChange={e => setFilters({ ...filters, guests: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
          data-testid="filter-guests" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-[#1B1B1B] mb-2">{t('filter_price_range')}</label>
        <div className="flex gap-2">
          <input type="number" placeholder={t('filter_min')} value={filters.min_price}
            onChange={e => setFilters({ ...filters, min_price: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
          <input type="number" placeholder={t('filter_max')} value={filters.max_price}
            onChange={e => setFilters({ ...filters, max_price: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
        </div>
      </div>
      <button type="submit"
        className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-2.5 rounded-lg transition-colors"
        data-testid="apply-filters-button">
        {t('filter_apply')}
      </button>
      <button type="button" onClick={clearFilters}
        className="w-full border border-gray-300 text-[#6B7280] font-medium py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
        data-testid="clear-filters-button">
        {t('filter_clear')}
      </button>
    </form>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#1B1B1B]">{t('rooms_page_title')}</h1>
            <p className="text-[#6B7280] text-sm mt-1">{rooms.length} {t('rooms_page_subtitle_available')}</p>
          </div>
          <button
            className="md:hidden flex items-center gap-2 bg-[#2D6A4F] text-white px-4 py-2 rounded-lg text-sm font-medium"
            onClick={() => setFiltersOpen(!filtersOpen)}
            data-testid="mobile-filters-toggle">
            <SlidersHorizontal className="h-4 w-4" /> {t('rooms_filter_heading')}
          </button>
        </div>

        <div className="flex gap-6">
          {/* Desktop Filters */}
          <aside className="hidden md:block w-64 shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-5 border border-black/5 sticky top-24">
              <h2 className="font-bold text-[#1B1B1B] mb-4 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" /> {t('rooms_filter_heading')}
              </h2>
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile Filters Drawer */}
          {filtersOpen && (
            <div className="md:hidden fixed inset-0 z-50 flex">
              <div className="fixed inset-0 bg-black/50" onClick={() => setFiltersOpen(false)} />
              <div className="relative w-72 bg-white h-full p-5 overflow-y-auto z-50">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-[#1B1B1B]">{t('rooms_filter_heading')}</h2>
                  <button onClick={() => setFiltersOpen(false)}><X className="h-5 w-5" /></button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Room Grid */}
          <main className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-gray-200 rounded-xl h-72 animate-pulse" />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-[#6B7280] text-lg">{t('rooms_not_found')}</p>
                <button onClick={clearFilters} className="mt-4 text-[#2D6A4F] font-medium hover:underline">
                  {t('rooms_clear_filters')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map(room => (
                  <div
                    key={room._id}
                    className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 border-l-4 border-l-[#2D6A4F]"
                    data-testid={`room-item-${room._id}`}
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={room.images?.[0] || 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=400'}
                        alt={`Room ${room.room_number}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-[#2D6A4F] text-white text-xs px-2 py-1 rounded-full font-medium">
                        {room.category}
                      </span>
                      {filters.checkIn && filters.checkOut && (
                        <span className={`absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full font-medium ${room.is_available !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {room.is_available !== false ? t('room_status_available') : t('room_status_unavailable')}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-[#1B1B1B]">Room {room.room_number}</h3>
                          {room.floor && (
                            <p className="text-xs text-[#6B7280]">{t('room_floor')} {room.floor}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#E76F00]">{formatCurrency(room.base_price)}</p>
                          <p className="text-xs text-[#6B7280]">{t('room_per_night')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[#6B7280] mb-3">
                        <Users className="h-3 w-3" /> {t('room_capacity')}: {room.capacity}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {room.amenities?.slice(0, 3).map(a => (
                          <span key={a} className="bg-[#D8F3DC] text-[#2D6A4F] text-xs px-2 py-0.5 rounded-full">{a}</span>
                        ))}
                      </div>
                      <Link
                        to={`/rooms/${room._id}${filters.checkIn ? `?checkIn=${filters.checkIn}&checkOut=${filters.checkOut}` : ''}`}
                        className="block w-full text-center bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm font-semibold py-2 rounded-lg transition-colors"
                        data-testid={`view-room-${room._id}`}
                      >
                        {t('room_view_details')}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
