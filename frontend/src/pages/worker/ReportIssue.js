import React, { useState } from 'react';
import { staffApi } from '../../api/admin';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export default function ReportIssue() {
  const [form, setForm] = useState({ room_number: '', title: '', description: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await staffApi.reportMaintenance(form);
      setSuccess(true);
    } catch (e) {
      setError('Failed to submit report');
    }
    setLoading(false);
  };

  if (success) return (
    <div className="text-center py-20">
      <CheckCircle className="h-16 w-16 text-[#2D6A4F] mx-auto mb-4" />
      <h2 className="text-xl font-bold text-[#1B1B1B] mb-2">Issue Reported!</h2>
      <p className="text-[#6B7280] mb-4">Management has been notified.</p>
      <button onClick={() => { setSuccess(false); setForm({ room_number: '', title: '', description: '', priority: 'medium' }); }}
        className="bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
        data-testid="report-another-button">
        Report Another
      </button>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Report an Issue</h1>
      <div className="max-w-lg">
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6">
          {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Room Number</label>
              <input value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })}
                placeholder="e.g., 101 (optional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="issue-room-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Priority</label>
              <div className="grid grid-cols-4 gap-2">
                {['low', 'medium', 'high', 'urgent'].map(p => (
                  <button key={p} type="button" onClick={() => setForm({ ...form, priority: p })}
                    className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${form.priority === p
                      ? 'bg-[#2D6A4F] text-white'
                      : 'bg-gray-100 text-[#6B7280] hover:bg-gray-200'}`}
                    data-testid={`priority-${p}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Issue Title *</label>
              <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Brief description of the issue"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="issue-title-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Description *</label>
              <textarea required rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the issue in detail..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                data-testid="issue-description-input" />
            </div>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
              data-testid="submit-issue-button">
              <AlertTriangle className="h-4 w-4" /> {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
