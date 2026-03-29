import React, { useState, useEffect } from 'react';
import { roomsApi } from '../../api/rooms';
import { bookingsApi } from '../../api/bookings';

const STATUS_CONFIG = {
  available: { color: 'bg-green-100 border-green-300 text-green-700', label: 'Available' },
  occupied: { color: 'bg-orange-100 border-orange-300 text-orange-700', label: 'Occupied' },
  maintenance: { color: 'bg-red-100 border-red-300 text-red-700', label: 'Maintenance' },
  cleaning: { color: 'bg-yellow-100 border-yellow-300 text-yellow-700', label: 'Cleaning' },
};

export default function RoomGrid() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [guestInfo, setGuestInfo] = useState(null);

  useEffect(() => {
    roomsApi.list({ limit: 100 }).then(r => { setRooms(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleRoomClick = async (room) => {
    setSelected(room);
    setGuestInfo(null);
    if (room.status === 'occupied') {
      try {
        const res = await bookingsApi.list({ status: 'checked_in', limit: 50 });
        const current = res.data.data?.find(b => b.room_number === room.room_number);
        setGuestInfo(current || null);
      } catch (e) {}
    }
  };

  const categories = [...new Set(rooms.map(r => r.category))];

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-4">Room Occupancy Grid</h1>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-6">
        {Object.entries(STATUS_CONFIG).map(([k, v]) => (
          <div key={k} className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${v.color}`}>
            <div className={`w-2 h-2 rounded-full ${v.color.split(' ')[0].replace('100', '500').replace('bg-', 'bg-')}`} />
            {v.label}
          </div>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {[...Array(12)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map(cat => (
            <div key={cat}>
              <h2 className="text-sm font-bold text-[#6B7280] uppercase tracking-wide mb-3">{cat}</h2>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
                {rooms.filter(r => r.category === cat).map(room => {
                  const cfg = STATUS_CONFIG[room.status] || STATUS_CONFIG.available;
                  return (
                    <button key={room._id} onClick={() => handleRoomClick(room)}
                      className={`p-3 rounded-xl border-2 text-center transition-all hover:shadow-md hover:scale-105 ${cfg.color} ${selected?._id === room._id ? 'ring-2 ring-[#2D6A4F]' : ''}`}
                      data-testid={`room-grid-${room.room_number}`}>
                      <p className="font-bold text-lg">{room.room_number}</p>
                      <p className="text-xs opacity-70">{cfg.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Detail Panel */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-[#1B1B1B]">Room {selected.room_number}</h3>
                <p className="text-sm text-[#6B7280]">{selected.category} · Floor {selected.floor || 'N/A'}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium border ${STATUS_CONFIG[selected.status]?.color || 'bg-gray-100'}`}>
                {STATUS_CONFIG[selected.status]?.label || selected.status}
              </span>
            </div>

            {guestInfo && (
              <div className="bg-[#D8F3DC] rounded-xl p-4 mb-4">
                <p className="text-sm font-semibold text-[#2D6A4F] mb-1">Current Guest</p>
                <p className="text-sm font-bold text-[#1B1B1B]">{guestInfo.customer_name}</p>
                <p className="text-xs text-[#6B7280]">{guestInfo.customer_phone}</p>
                <p className="text-xs text-[#6B7280] mt-1">
                  Check-out: {guestInfo.check_out ? new Date(guestInfo.check_out).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'}
                </p>
              </div>
            )}

            <div className="text-sm text-[#6B7280] space-y-1 mb-4">
              <p>Capacity: <strong>{selected.capacity}</strong></p>
              <p>Base Rate: <strong className="text-[#E76F00]">₹{selected.base_price?.toLocaleString('en-IN')}/night</strong></p>
              <div className="flex flex-wrap gap-1 mt-2">
                {selected.amenities?.slice(0, 4).map(a => (
                  <span key={a} className="bg-[#D8F3DC] text-[#2D6A4F] text-xs px-2 py-0.5 rounded-full">{a}</span>
                ))}
              </div>
            </div>

            <button onClick={() => setSelected(null)}
              className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white py-2 rounded-lg text-sm font-semibold transition-colors"
              data-testid="close-room-panel">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
