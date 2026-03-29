import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { MessageSquare, X } from 'lucide-react';

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [response, setResponse] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const fetch = () => {
    adminApi.listEnquiries().then(r => { setEnquiries(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const handleRespond = async () => {
    setSaving(true);
    try {
      await adminApi.respondEnquiry(selected._id, { response });
      setMsg('Response sent');
      setSelected(null);
      setResponse('');
      fetch();
    } catch (e) { setMsg('Failed to respond'); }
    setSaving(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Customer Enquiries</h1>
      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="space-y-4">
        {loading ? [...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />) :
        enquiries.map(e => (
          <div key={e._id} className={`bg-white rounded-xl shadow-sm border border-black/5 p-5 border-l-4 ${e.is_responded ? 'border-l-[#2D6A4F]' : 'border-l-[#E76F00]'}`} data-testid={`enquiry-${e._id}`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <p className="font-bold text-[#1B1B1B]">{e.name}</p>
                  <span className="text-sm text-[#6B7280]">{e.phone}</span>
                  {e.email && <span className="text-sm text-[#6B7280]">{e.email}</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${e.is_responded ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {e.is_responded ? 'Responded' : 'Pending'}
                  </span>
                </div>
                <p className="text-sm text-[#6B7280] mb-1">{e.message}</p>
                {e.check_in && <p className="text-xs text-[#6B7280]">Interested check-in: {new Date(e.check_in).toLocaleDateString('en-IN')}</p>}
                {e.response && <p className="text-xs text-[#2D6A4F] font-medium mt-1">Response: {e.response}</p>}
              </div>
              {!e.is_responded && (
                <button onClick={() => { setSelected(e); setResponse(''); }}
                  className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors shrink-0"
                  data-testid={`respond-enquiry-${e._id}`}>
                  <MessageSquare className="h-4 w-4" /> Respond
                </button>
              )}
            </div>
          </div>
        ))}
        {!loading && enquiries.length === 0 && <div className="text-center py-16 text-[#6B7280]">No enquiries yet</div>}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Respond to Enquiry</h2>
              <button onClick={() => setSelected(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>
            <p className="text-sm text-[#6B7280] mb-1"><strong>{selected.name}</strong> asks:</p>
            <p className="text-sm bg-gray-50 rounded-lg p-3 mb-4">{selected.message}</p>
            <textarea rows={4} value={response} onChange={e => setResponse(e.target.value)}
              placeholder="Type your response..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] resize-none mb-4"
              data-testid="enquiry-response-textarea" />
            <div className="flex gap-3">
              <button onClick={handleRespond} disabled={saving || !response.trim()}
                className="flex-1 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
                data-testid="send-response-button">
                {saving ? 'Sending...' : 'Send Response'}
              </button>
              <button onClick={() => setSelected(null)} className="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm text-[#6B7280] hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
