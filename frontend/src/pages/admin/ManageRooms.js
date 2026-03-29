import React, { useState, useEffect } from 'react';
import { roomsApi } from '../../api/rooms';
import { Plus, Edit, Trash2, X, AlertCircle } from 'lucide-react';

const CATEGORIES = ['Standard', 'Deluxe', 'Suite', 'Family', 'Presidential'];

export default function ManageRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [editRoom, setEditRoom] = useState(null);
  const [form, setForm] = useState({ room_number: '', category: 'Standard', description: '', base_price: '', seasonal_price: '', capacity: 2, floor: '', amenities: '', images: '', total_units: 1 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchRooms = () => {
    roomsApi.list({ limit: 100 }).then(r => { setRooms(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchRooms(); }, []);

  const openAdd = () => {
    setForm({ room_number: '', category: 'Standard', description: '', base_price: '', seasonal_price: '', capacity: 2, floor: '', amenities: '', images: '', total_units: 1 });
    setError('');
    setModal('add');
  };

  const openEdit = (room) => {
    setEditRoom(room);
    setForm({
      room_number: room.room_number, category: room.category, description: room.description || '',
      base_price: room.base_price, seasonal_price: room.seasonal_price || '',
      capacity: room.capacity, floor: room.floor || '', total_units: room.total_units || 1,
      amenities: (room.amenities || []).join(', '), images: (room.images || []).join('\n')
    });
    setError('');
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = {
        ...form,
        base_price: parseFloat(form.base_price),
        seasonal_price: form.seasonal_price ? parseFloat(form.seasonal_price) : undefined,
        capacity: parseInt(form.capacity),
        floor: form.floor ? parseInt(form.floor) : undefined,
        total_units: parseInt(form.total_units),
        amenities: form.amenities.split(',').map(s => s.trim()).filter(Boolean),
        images: form.images.split('\n').map(s => s.trim()).filter(Boolean),
      };
      if (modal === 'add') await roomsApi.create(data);
      else await roomsApi.update(editRoom._id, data);
      setMsg(modal === 'add' ? 'Room added' : 'Room updated');
      setModal(null);
      fetchRooms();
    } catch (e) {
      setError(e.response?.data?.detail || 'Save failed');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await roomsApi.delete(id);
      setMsg('Room deactivated');
      setDeleteConfirm(null);
      fetchRooms();
    } catch (e) {
      setMsg('Delete failed');
    }
  };

  const STATUS_COLORS = { available: 'bg-green-100 text-green-700', occupied: 'bg-orange-100 text-orange-700', maintenance: 'bg-red-100 text-red-700', cleaning: 'bg-yellow-100 text-yellow-700' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">Manage Rooms</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors" data-testid="add-room-button">
          <Plus className="h-4 w-4" /> Add Room
        </button>
      </div>

      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Room', 'Category', 'Floor', 'Capacity', 'Base Price', 'Status', 'Active', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_, i) => <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-5 bg-gray-200 rounded animate-pulse" /></td></tr>) :
              rooms.map(room => (
                <tr key={room._id} className="hover:bg-gray-50" data-testid={`room-row-${room._id}`}>
                  <td className="px-4 py-3 font-bold text-[#1B1B1B]">{room.room_number}</td>
                  <td className="px-4 py-3">{room.category}</td>
                  <td className="px-4 py-3">{room.floor || '-'}</td>
                  <td className="px-4 py-3">{room.capacity}</td>
                  <td className="px-4 py-3 text-[#E76F00] font-medium">₹{parseFloat(room.base_price).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[room.status] || 'bg-gray-100'}`}>{room.status}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${room.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{room.is_active ? 'Yes' : 'No'}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(room)} className="p-1.5 text-[#2D6A4F] hover:bg-[#D8F3DC] rounded transition-colors" data-testid={`edit-room-${room._id}`}><Edit className="h-4 w-4" /></button>
                      <button onClick={() => setDeleteConfirm(room._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" data-testid={`delete-room-${room._id}`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rooms.length === 0 && <div className="text-center py-10 text-[#6B7280]">No rooms found</div>}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-[#1B1B1B]">{modal === 'add' ? 'Add New Room' : 'Edit Room'}</h2>
              <button onClick={() => setModal(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>
            {error && <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 mb-4 text-sm"><AlertCircle className="h-4 w-4" /> {error}</div>}
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">Room Number *</label>
                  <input required value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} disabled={modal === 'edit'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] disabled:bg-gray-50"
                    data-testid="room-number-input" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">Category *</label>
                  <select required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="room-category-select">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">Base Price (₹) *</label>
                  <input type="number" required value={form.base_price} onChange={e => setForm({ ...form, base_price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="room-price-input" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">Seasonal Price (₹)</label>
                  <input type="number" value={form.seasonal_price} onChange={e => setForm({ ...form, seasonal_price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">Capacity *</label>
                  <input type="number" min="1" required value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">Floor</label>
                  <input type="number" value={form.floor} onChange={e => setForm({ ...form, floor: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Description</label>
                <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Amenities (comma separated)</label>
                <input value={form.amenities} onChange={e => setForm({ ...form, amenities: e.target.value })}
                  placeholder="Free WiFi, AC, LED TV..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Image URLs (one per line)</label>
                <textarea rows={3} value={form.images} onChange={e => setForm({ ...form, images: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60" data-testid="save-room-button">
                  {saving ? 'Saving...' : 'Save Room'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm text-[#6B7280] hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
            <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h3 className="font-bold text-lg mb-2">Deactivate Room?</h3>
            <p className="text-sm text-[#6B7280] mb-5">Room will be hidden from listings.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-300 py-2 rounded-lg text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium" data-testid="confirm-delete-room">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
