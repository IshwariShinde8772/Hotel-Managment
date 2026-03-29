import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { Plus, Edit, Trash2, X, AlertCircle, AlertTriangle } from 'lucide-react';

const CATEGORIES = ['linen', 'toiletries', 'food', 'cleaning', 'maintenance'];

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ item_name: '', category: 'linen', quantity: '', unit: '', reorder_level: 10 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const fetchItems = () => {
    adminApi.listInventory({ category: catFilter }).then(r => { setItems(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, [catFilter]);

  const openAdd = () => {
    setForm({ item_name: '', category: 'linen', quantity: '', unit: '', reorder_level: 10 });
    setError('');
    setModal('add');
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ item_name: item.item_name, category: item.category, quantity: item.quantity, unit: item.unit, reorder_level: item.reorder_level });
    setError('');
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (modal === 'add') {
        await adminApi.addInventory({ ...form, quantity: parseInt(form.quantity), reorder_level: parseInt(form.reorder_level) });
        setMsg('Item added');
      } else {
        await adminApi.updateInventory(editItem._id, { quantity: parseInt(form.quantity), reorder_level: parseInt(form.reorder_level), category: form.category });
        setMsg('Item updated');
      }
      setModal(null);
      fetchItems();
    } catch (e) {
      setError(e.response?.data?.detail || 'Save failed');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteInventory(id);
      setMsg('Item deleted');
      fetchItems();
    } catch (e) {
      setMsg('Delete failed');
    }
  };

  const lowItems = items.filter(i => i.quantity <= i.reorder_level);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">Inventory Management</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors" data-testid="add-inventory-button">
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      {lowItems.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-5 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-[#E76F00] shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-[#E76F00] text-sm">{lowItems.length} item(s) below reorder level</p>
            <p className="text-xs text-[#6B7280]">{lowItems.map(i => i.item_name).join(', ')}</p>
          </div>
        </div>
      )}

      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="flex flex-wrap gap-2 mb-5">
        {['', ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setCatFilter(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${catFilter === c ? 'bg-[#2D6A4F] text-white' : 'bg-gray-100 text-[#6B7280] hover:bg-gray-200'}`}
            data-testid={`inventory-filter-${c || 'all'}`}>
            {c || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Item', 'Category', 'Quantity', 'Unit', 'Reorder Level', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_, i) => <tr key={i}><td colSpan={7}><div className="h-5 bg-gray-200 rounded animate-pulse m-4" /></td></tr>) :
              items.map(item => {
                const isLow = item.quantity <= item.reorder_level;
                return (
                  <tr key={item._id} className={`hover:bg-gray-50 ${isLow ? 'bg-orange-50/30' : ''}`} data-testid={`inventory-item-${item._id}`}>
                    <td className="px-4 py-3 font-medium text-[#1B1B1B]">{item.item_name}</td>
                    <td className="px-4 py-3 capitalize">{item.category}</td>
                    <td className={`px-4 py-3 font-bold ${isLow ? 'text-red-600' : 'text-[#2D6A4F]'}`}>{item.quantity}</td>
                    <td className="px-4 py-3 text-[#6B7280]">{item.unit}</td>
                    <td className="px-4 py-3">{item.reorder_level}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isLow ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {isLow ? 'Low Stock' : 'OK'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(item)} className="p-1.5 text-[#2D6A4F] hover:bg-[#D8F3DC] rounded transition-colors" data-testid={`edit-inventory-${item._id}`}><Edit className="h-4 w-4" /></button>
                        <button onClick={() => handleDelete(item._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" data-testid={`delete-inventory-${item._id}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && items.length === 0 && <div className="text-center py-10 text-[#6B7280]">No inventory items</div>}
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-[#1B1B1B]">{modal === 'add' ? 'Add Item' : 'Update Item'}</h2>
              <button onClick={() => setModal(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>
            {error && <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 mb-4 text-sm"><AlertCircle className="h-4 w-4" /> {error}</div>}
            <form onSubmit={handleSave} className="space-y-4">
              {modal === 'add' && (
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Item Name *</label>
                  <input required value={form.item_name} onChange={e => setForm({ ...form, item_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="inventory-name-input" />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="inventory-category-select">
                  {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Quantity *</label>
                  <input type="number" required min="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="inventory-quantity-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Unit</label>
                  <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
                    placeholder="pieces, kg, liters..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Reorder Level</label>
                <input type="number" min="0" value={form.reorder_level} onChange={e => setForm({ ...form, reorder_level: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60" data-testid="save-inventory-button">
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm text-[#6B7280] hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
