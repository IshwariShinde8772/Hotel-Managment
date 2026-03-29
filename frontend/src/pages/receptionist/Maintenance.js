import React, { useState, useEffect } from 'react';
import { adminApi, staffApi } from '../../api/admin';
import { AlertTriangle, Plus, CheckCircle } from 'lucide-react';

const PRIORITY_COLORS = {
  low: 'bg-blue-100 text-blue-700', medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700', urgent: 'bg-red-100 text-red-700'
};
const STATUS_COLORS = {
  open: 'bg-red-100 text-red-700', in_progress: 'bg-yellow-100 text-yellow-700', resolved: 'bg-green-100 text-green-700'
};

export default function ReceptionistMaintenance() {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ room_number: '', title: '', description: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);

  const fetchLogs = () => {
    adminApi.listMaintenance().then(r => setLogs(r.data.data || [])).catch(() => {});
  };

  useEffect(() => { fetchLogs(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await staffApi.reportMaintenance(form);
      setMsg('Maintenance issue reported successfully');
      setForm({ room_number: '', title: '', description: '', priority: 'medium' });
      setShowForm(false);
      fetchLogs();
    } catch (e) {
      setMsg('Failed to report issue');
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">Maintenance Log</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          data-testid="report-issue-button">
          <Plus className="h-4 w-4" /> Report Issue
        </button>
      </div>

      {msg && <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${msg.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>}

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6 mb-6">
          <h2 className="font-bold text-[#1B1B1B] mb-4">Report New Issue</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Room Number</label>
                <input value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })}
                  placeholder="e.g., 101"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="maintenance-room-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="maintenance-priority-select">
                  {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Issue Title *</label>
              <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Brief issue description"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="maintenance-title-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Description *</label>
              <textarea required rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Detailed description of the issue..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                data-testid="maintenance-desc-input" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={loading}
                className="bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
                data-testid="maintenance-submit-button">
                {loading ? 'Reporting...' : 'Submit Report'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-gray-300 px-6 py-2.5 rounded-lg text-sm text-[#6B7280] hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {logs.map(log => (
          <div key={log._id} className="bg-white rounded-xl shadow-sm border border-black/5 p-5" data-testid={`maintenance-log-${log._id}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className={`h-5 w-5 mt-0.5 shrink-0 ${log.priority === 'urgent' || log.priority === 'high' ? 'text-[#E76F00]' : 'text-yellow-500'}`} />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-[#1B1B1B]">{log.title}</h3>
                    {log.room_number && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Room {log.room_number}</span>}
                  </div>
                  <p className="text-sm text-[#6B7280] mb-2">{log.description}</p>
                  <p className="text-xs text-[#6B7280]">Reported by: {log.reported_by_name || 'Staff'}</p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${PRIORITY_COLORS[log.priority] || 'bg-gray-100'}`}>{log.priority}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[log.status] || 'bg-gray-100'}`}>{log.status?.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-center py-16 text-[#6B7280]">
            <CheckCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No maintenance issues</p>
          </div>
        )}
      </div>
    </div>
  );
}
