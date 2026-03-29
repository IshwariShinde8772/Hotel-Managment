import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { Save } from 'lucide-react';

export default function Settings() {
  const [form, setForm] = useState({ hotel_name: '', gst_percent: 12, address: '', phone: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    adminApi.getSettings().then(r => { setForm(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await adminApi.updateSettings(form);
      setMsg('Settings saved successfully');
    } catch (e) {
      setMsg('Failed to save settings');
    }
    setSaving(false);
  };

  if (loading) return <div className="animate-pulse h-64 bg-gray-200 rounded-xl" />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Hotel Settings</h1>
      <div className="max-w-lg">
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6">
          {msg && (
            <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${msg.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`} data-testid="settings-message">
              {msg}
            </div>
          )}
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Hotel Name *</label>
              <input required value={form.hotel_name || ''} onChange={e => setForm({ ...form, hotel_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="settings-hotel-name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">GST Percentage (%)</label>
              <input type="number" min="0" max="100" step="0.5" value={form.gst_percent || 12} onChange={e => setForm({ ...form, gst_percent: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="settings-gst-percent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Address</label>
              <textarea rows={2} value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                data-testid="settings-address" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Phone</label>
              <input value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="settings-phone" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Email</label>
              <input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="settings-email" />
            </div>
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
              data-testid="save-settings-button">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
