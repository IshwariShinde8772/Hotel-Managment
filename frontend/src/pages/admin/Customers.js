import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { Users } from 'lucide-react';

function formatCurrency(a) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a); }

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    adminApi.listCustomers({ page, limit }).then(r => {
      setCustomers(r.data.data || []);
      setTotal(r.data.total || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Customers</h1>
      <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Name', 'Email', 'Phone', 'Bookings', 'Total Spent', 'Joined'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_, i) => <tr key={i}><td colSpan={6}><div className="h-5 bg-gray-200 rounded animate-pulse m-4" /></td></tr>) :
              customers.map(c => (
                <tr key={c._id} className="hover:bg-gray-50" data-testid={`customer-row-${c._id}`}>
                  <td className="px-4 py-3 font-medium text-[#1B1B1B]">{c.name || 'Guest'}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{c.email || '-'}</td>
                  <td className="px-4 py-3">{c.phone_no}</td>
                  <td className="px-4 py-3">{c.total_bookings || 0}</td>
                  <td className="px-4 py-3 text-[#E76F00] font-medium">{formatCurrency(c.total_spent || 0)}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{c.created_at ? new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && customers.length === 0 && (
            <div className="text-center py-16">
              <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-[#6B7280]">No customers yet</p>
            </div>
          )}
        </div>
        {total > limit && (
          <div className="p-4 border-t border-gray-100 flex justify-between items-center text-sm">
            <span className="text-[#6B7280]">Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50">Prev</button>
              <button disabled={page * limit >= total} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
