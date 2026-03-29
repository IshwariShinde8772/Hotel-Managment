import React, { useState } from 'react';
import { staffApi } from '../../api/admin';
import { useAuth } from '../../store/authStore';
import { Star, Send } from 'lucide-react';

export default function Feedback() {
  const { user } = useAuth();
  const [form, setForm] = useState({ cust_name: user?.name || '', rating: 5, title: '', comment: '', location: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.comment.trim()) { setError('Please write a comment'); return; }
    setLoading(true);
    setError('');
    try {
      await staffApi.submitFeedback(form);
      setSuccess(true);
    } catch (e) {
      setError('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="text-center py-20">
      <div className="w-16 h-16 bg-[#D8F3DC] rounded-full flex items-center justify-center mx-auto mb-4">
        <Send className="h-8 w-8 text-[#2D6A4F]" />
      </div>
      <h2 className="text-xl font-bold text-[#1B1B1B] mb-2">Thank You!</h2>
      <p className="text-[#6B7280]">Your feedback has been submitted for review.</p>
      <button onClick={() => setSuccess(false)} className="mt-4 text-[#2D6A4F] font-medium hover:underline">Submit Another</button>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Share Feedback</h1>
      <div className="max-w-lg">
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6">
          {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Your Name</label>
              <input type="text" required value={form.cust_name} onChange={e => setForm({ ...form, cust_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="feedback-name-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-2">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })}
                    className="text-2xl transition-transform hover:scale-110"
                    data-testid={`star-${n}`}>
                    <Star className={`h-8 w-8 ${n <= form.rating ? 'fill-[#E76F00] text-[#E76F00]' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Title</label>
              <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Brief summary"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="feedback-title-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Comment *</label>
              <textarea required rows={4} value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })}
                placeholder="Tell us about your experience..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                data-testid="feedback-comment-input" />
            </div>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
              data-testid="submit-feedback-button">
              <Send className="h-4 w-4" /> {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
