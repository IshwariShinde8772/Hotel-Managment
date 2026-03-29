import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Users, BedDouble, UserCheck, Wrench, HelpCircle, AlertTriangle } from 'lucide-react';

function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a); }
function formatDate(s) { return s ? new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'; }

function StatCard({ label, value, icon, sub, accent }) {
  return (
    <div className={`bg-white rounded-xl p-5 shadow-sm border border-black/5 border-l-4 ${accent}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xl font-bold text-[#1B1B1B]">{value}</p>
          <p className="text-sm text-[#6B7280] mt-0.5">{label}</p>
          {sub && <p className="text-xs text-[#6B7280] mt-1">{sub}</p>}
        </div>
        <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
      </div>
    </div>
  );
}

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
  checked_in: 'bg-green-100 text-green-700', checked_out: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-700'
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.dashboard().then(r => { setData(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}</div>
      <div className="h-64 bg-gray-200 rounded-xl animate-pulse" />
    </div>
  );

  const chartData = data?.monthly_revenue?.map(m => ({
    month: m._id || '', revenue: m.revenue || 0, bookings: m.bookings || 0
  })) || [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6" data-testid="admin-stats">
        <StatCard label="Total Revenue" value={formatCurrency(data?.total_revenue || 0)} icon={<TrendingUp className="h-5 w-5 text-[#E76F00]" />} accent="border-l-[#E76F00]" />
        <StatCard label="Total Bookings" value={data?.total_bookings || 0} icon={<BedDouble className="h-5 w-5 text-[#2D6A4F]" />} accent="border-l-[#2D6A4F]" sub={`${data?.checked_in || 0} checked in`} />
        <StatCard label="Occupancy Rate" value={`${data?.occupancy_rate || 0}%`} icon={<UserCheck className="h-5 w-5 text-blue-500" />} accent="border-l-blue-500" />
        <StatCard label="Active Staff" value={data?.active_staff || 0} icon={<Users className="h-5 w-5 text-purple-500" />} accent="border-l-purple-500" />
        <StatCard label="Pending Issues" value={data?.pending_maintenance || 0} icon={<Wrench className="h-5 w-5 text-red-500" />} accent="border-l-red-500" />
        <StatCard label="New Enquiries" value={data?.new_enquiries || 0} icon={<HelpCircle className="h-5 w-5 text-orange-500" />} accent="border-l-orange-500" />
      </div>

      {/* Revenue Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6 mb-6">
          <h2 className="font-bold text-[#1B1B1B] mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [formatCurrency(v), 'Revenue']} />
              <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={i % 2 === 0 ? '#2D6A4F' : '#E76F00'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-black/5">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-bold text-[#1B1B1B]">Recent Bookings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>{['Guest', 'Room', 'Check-in', 'Amount', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.recent_bookings?.map(b => (
                  <tr key={b._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-[#1B1B1B]">{b.customer_name || 'Guest'}</td>
                    <td className="px-4 py-3">{b.room_number}</td>
                    <td className="px-4 py-3 text-[#6B7280]">{formatDate(b.check_in)}</td>
                    <td className="px-4 py-3 text-[#E76F00] font-medium">{formatCurrency(b.total_amount)}</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100'}`}>{b.status?.replace('_', ' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!data?.recent_bookings || data.recent_bookings.length === 0) && <div className="text-center py-8 text-[#6B7280]">No bookings yet</div>}
          </div>
        </div>

        {/* Alerts */}
        <div className="space-y-4">
          {data?.low_inventory?.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-black/5 p-5">
              <h3 className="font-bold text-[#1B1B1B] mb-3 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-[#E76F00]" /> Low Inventory</h3>
              <div className="space-y-2">
                {data.low_inventory.slice(0, 5).map(i => (
                  <div key={i._id} className="flex justify-between text-sm">
                    <span className="text-[#1B1B1B]">{i.item_name}</span>
                    <span className="text-red-600 font-medium">{i.quantity} left</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="bg-[#D8F3DC] rounded-xl p-5">
            <h3 className="font-bold text-[#2D6A4F] mb-2">Quick Stats</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Confirmed</span><span className="font-medium">{data?.confirmed || 0}</span></div>
              <div className="flex justify-between"><span>Checked In</span><span className="font-medium">{data?.checked_in || 0}</span></div>
              <div className="flex justify-between"><span>Cancelled</span><span className="font-medium text-red-600">{data?.cancelled || 0}</span></div>
              <div className="flex justify-between border-t pt-2"><span>GST Collected</span><span className="font-medium text-[#E76F00]">{formatCurrency(data?.total_gst || 0)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
