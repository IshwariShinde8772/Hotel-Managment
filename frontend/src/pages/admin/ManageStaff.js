import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { Plus, Edit, UserX, X, AlertCircle } from 'lucide-react';

const ROLES = ['receptionist', 'housekeeping', 'kitchen', 'server', 'manager'];

export default function ManageStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [editStaff, setEditStaff] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'receptionist', password: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [deactivateConfirm, setDeactivateConfirm] = useState(null);

  const fetchStaff = () => {
    adminApi.listStaff({ role: roleFilter }).then(r => { setStaff(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchStaff(); }, [roleFilter]);

  const openAdd = () => {
    setForm({ name: '', email: '', phone: '', role: 'receptionist', password: '' });
    setError('');
    setModal('add');
  };

  const openEdit = (s) => {
    setEditStaff(s);
    setForm({ name: s.name, email: s.email, phone: s.phone, role: s.role, password: '' });
    setError('');
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (modal === 'add') {
        await adminApi.createStaff(form);
        setMsg('Staff member added');
      } else {
        await adminApi.updateStaff(editStaff._id, { name: form.name, phone: form.phone, role: form.role });
        setMsg('Staff updated');
      }
      setModal(null);
      fetchStaff();
    } catch (e) {
      setError(e.response?.data?.detail || 'Save failed');
    }
    setSaving(false);
  };

  const handleDeactivate = async (id) => {
    try {
      await adminApi.deleteStaff(id);
      setMsg('Staff deactivated');
      setDeactivateConfirm(null);
      fetchStaff();
    } catch (e) {
      setMsg('Action failed');
    }
  };

  const ROLE_COLORS = {
    receptionist: 'bg-blue-100 text-blue-700', housekeeping: 'bg-green-100 text-green-700',
    kitchen: 'bg-orange-100 text-orange-700', server: 'bg-purple-100 text-purple-700',
    manager: 'bg-gray-100 text-gray-700'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">Manage Staff</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors" data-testid="add-staff-button">
          <Plus className="h-4 w-4" /> Add Staff
        </button>
      </div>

      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      {/* Role Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {['', ...ROLES].map(r => (
          <button key={r} onClick={() => setRoleFilter(r)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${roleFilter === r ? 'bg-[#2D6A4F] text-white' : 'bg-gray-100 text-[#6B7280] hover:bg-gray-200'}`}
            data-testid={`role-filter-${r || 'all'}`}>
            {r || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-black/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Name', 'Email', 'Phone', 'Role', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-5 bg-gray-200 rounded animate-pulse" /></td></tr>) :
              staff.map(s => (
                <tr key={s._id} className="hover:bg-gray-50" data-testid={`staff-row-${s._id}`}>
                  <td className="px-4 py-3 font-medium text-[#1B1B1B]">{s.name}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{s.email}</td>
                  <td className="px-4 py-3">{s.phone}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${ROLE_COLORS[s.role] || 'bg-gray-100'}`}>{s.role}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{s.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="p-1.5 text-[#2D6A4F] hover:bg-[#D8F3DC] rounded transition-colors" data-testid={`edit-staff-${s._id}`}><Edit className="h-4 w-4" /></button>
                      {s.is_active && <button onClick={() => setDeactivateConfirm(s._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" data-testid={`deactivate-staff-${s._id}`}><UserX className="h-4 w-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && staff.length === 0 && <div className="text-center py-10 text-[#6B7280]">No staff found</div>}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-[#1B1B1B]">{modal === 'add' ? 'Add Staff Member' : 'Edit Staff'}</h2>
              <button onClick={() => setModal(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>
            {error && <div className="flex items-center gap-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 mb-4 text-sm"><AlertCircle className="h-4 w-4" /> {error}</div>}
            <form onSubmit={handleSave} className="space-y-4">
              {[
                { key: 'name', label: 'Full Name', type: 'text', testid: 'staff-name-input' },
                { key: 'email', label: 'Email', type: 'email', testid: 'staff-email-input', disabled: modal === 'edit' },
                { key: 'phone', label: 'Phone', type: 'tel', testid: 'staff-phone-input' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">{f.label} *</label>
                  <input type={f.type} required value={form[f.key]} disabled={f.disabled}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] disabled:bg-gray-50"
                    data-testid={f.testid} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Role *</label>
                <select required value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  data-testid="staff-role-select">
                  {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                </select>
              </div>
              {modal === 'add' && (
                <div>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Password *</label>
                  <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                    data-testid="staff-password-input" />
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60" data-testid="save-staff-button">
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm text-[#6B7280] hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deactivate Confirm */}
      {deactivateConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
            <UserX className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h3 className="font-bold text-lg mb-2">Deactivate Staff?</h3>
            <p className="text-sm text-[#6B7280] mb-5">They will no longer be able to login.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeactivateConfirm(null)} className="flex-1 border border-gray-300 py-2 rounded-lg text-sm">Cancel</button>
              <button onClick={() => handleDeactivate(deactivateConfirm)} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium" data-testid="confirm-deactivate-staff">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
