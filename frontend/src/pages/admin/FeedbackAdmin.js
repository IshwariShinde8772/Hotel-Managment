import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { Star, Check, X, Trash2 } from 'lucide-react';

export default function FeedbackAdmin() {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetch = () => {
    adminApi.listFeedback().then(r => { setFeedback(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const update = async (id, status) => {
    try {
      await adminApi.updateFeedback(id, { status });
      setMsg(`Feedback ${status}`);
      fetch();
    } catch (e) { setMsg('Action failed'); }
  };

  const deleteFb = async (id) => {
    try {
      await adminApi.deleteFeedback(id);
      setMsg('Feedback deleted');
      fetch();
    } catch (e) { setMsg('Delete failed'); }
  };

  const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', published: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Feedback Management</h1>
      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="space-y-4">
        {loading ? [...Array(3)].map((_, i) => <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />) :
        feedback.map(fb => (
          <div key={fb._id} className="bg-white rounded-xl shadow-sm border border-black/5 border-l-4 border-l-[#2D6A4F] p-5" data-testid={`feedback-item-${fb._id}`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <p className="font-bold text-[#1B1B1B]">{fb.cust_name}</p>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < fb.rating ? 'fill-[#E76F00] text-[#E76F00]' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[fb.status] || 'bg-gray-100'}`}>{fb.status}</span>
                </div>
                {fb.title && <p className="font-medium text-sm mb-1">{fb.title}</p>}
                <p className="text-sm text-[#6B7280]">{fb.comment}</p>
                <p className="text-xs text-[#6B7280] mt-2">{fb.created_at ? new Date(fb.created_at).toLocaleDateString('en-IN') : ''}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                {fb.status !== 'published' && (
                  <button onClick={() => update(fb._id, 'published')}
                    className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors"
                    data-testid={`approve-feedback-${fb._id}`}>
                    <Check className="h-3 w-3" /> Approve
                  </button>
                )}
                {fb.status !== 'rejected' && (
                  <button onClick={() => update(fb._id, 'rejected')}
                    className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors"
                    data-testid={`reject-feedback-${fb._id}`}>
                    <X className="h-3 w-3" /> Reject
                  </button>
                )}
                <button onClick={() => deleteFb(fb._id)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                  data-testid={`delete-feedback-${fb._id}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {!loading && feedback.length === 0 && <div className="text-center py-16 text-[#6B7280]">No feedback yet</div>}
      </div>
    </div>
  );
}
