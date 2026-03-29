import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';

function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a || 0); }

export default function Reports() {
  const [data, setData] = useState(null);
  const [month, setMonth] = useState('');
  const [loading, setLoading] = useState(true);

  const fetch = (m = month) => {
    setLoading(true);
    adminApi.reports({ month: m }).then(r => { setData(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const exportCSV = () => {
    if (!data?.monthly) return;
    const headers = 'Month,Revenue,Bookings,GST';
    const rows = data.monthly.map(m => `${m._id},${m.revenue},${m.bookings},${m.gst}`);
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'reports.csv';
    a.click();
  };

  const stats = [
    { label: 'Total Bookings', value: data?.total_bookings || 0 },
    { label: 'Total Revenue', value: formatCurrency(data?.total_revenue) },
    { label: 'GST Collected', value: formatCurrency(data?.gst_collected) },
    { label: 'Unique Customers', value: data?.total_customers || 0 },
    { label: 'Cancelled', value: data?.cancelled || 0 },
    { label: 'Currently Occupied', value: data?.occupied_rooms || 0 },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">Reports</h1>
        <button onClick={exportCSV} className="flex items-center gap-2 bg-[#2D6A4F] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#1e4d39] transition-colors" data-testid="export-report-button">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <input type="month" value={month} onChange={e => setMonth(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
          data-testid="report-month-picker" />
        <button onClick={() => fetch(month)} className="bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors" data-testid="generate-report-button">Generate</button>
        <button onClick={() => { setMonth(''); fetch(''); }} className="border border-gray-300 px-4 py-2 rounded-lg text-sm text-[#6B7280] hover:bg-gray-50">All Time</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {stats.map((s, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-black/5 border-l-4 border-l-[#2D6A4F]">
            <p className="text-xl font-bold text-[#1B1B1B]">{loading ? '...' : s.value}</p>
            <p className="text-sm text-[#6B7280] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {data?.monthly?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6 mb-6">
          <h2 className="font-bold text-[#1B1B1B] mb-4">Monthly Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Revenue']} />
              <Bar dataKey="revenue" fill="#2D6A4F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data?.monthly?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-bold text-[#1B1B1B]">Monthly Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>{['Month', 'Bookings', 'Revenue', 'GST'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.monthly.map((m, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{m._id}</td>
                    <td className="px-4 py-3">{m.bookings}</td>
                    <td className="px-4 py-3 text-[#E76F00] font-medium">{formatCurrency(m.revenue)}</td>
                    <td className="px-4 py-3">{formatCurrency(m.gst)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
