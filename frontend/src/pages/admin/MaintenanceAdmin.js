import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { CheckCircle, AlertTriangle } from 'lucide-react';

const PRIORITY_COLORS = { low: 'bg-blue-100 text-blue-700', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-orange-100 text-orange-700', urgent: 'bg-red-100 text-red-700' };
const STATUS_COLORS = { open: 'bg-red-100 text-red-700', in_progress: 'bg-yellow-100 text-yellow-700', resolved: 'bg-green-100 text-green-700' };

export default function MaintenanceAdmin() {
  const [logs, setLogs] = useState([]);
  const [staff, setStaff] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    adminApi.listMaintenance({ status: statusFilter }).then(r => setLogs(r.data.data || [])).catch(() => {});
    adminApi.listStaff().then(r => setStaff(r.data.data || [])).catch(() => {});
  }, [statusFilter]);

  const update = async (id, data) => {
    try {
      await adminApi.updateMaintenance(id, data);
      setMsg('Updated successfully');
      adminApi.listMaintenance({ status: statusFilter }).then(r => setLogs(r.data.data || [])).catch(() => {});
    } catch (e) { setMsg('Update failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">Maintenance Management</h1>

      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="flex flex-wrap gap-2 mb-5">
        {['', 'open', 'in_progress', 'resolved'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${statusFilter === s ? 'bg-[#2D6A4F] text-white' : 'bg-gray-100 text-[#6B7280] hover:bg-gray-200'}`}
            data-testid={`maintenance-filter-${s || 'all'}`}>
            {s ? s.replace('_', ' ') : 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {logs.map(log => (
          <div key={log._id} className="bg-white rounded-xl shadow-sm border border-black/5 p-5" data-testid={`admin-maintenance-${log._id}`}>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="font-bold text-[#1B1B1B]">{log.title}</h3>
                  {log.room_number && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">Room {log.room_number}</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${PRIORITY_COLORS[log.priority] || 'bg-gray-100'}`}>{log.priority}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[log.status] || 'bg-gray-100'}`}>{log.status?.replace('_', ' ')}</span>
                </div>
                <p className="text-sm text-[#6B7280] mb-1">{log.description}</p>
                <p className="text-xs text-[#6B7280]">Reported by: {log.reported_by_name || 'Staff'}</p>
                {log.assigned_to_name && <p className="text-xs text-[#2D6A4F] font-medium">Assigned to: {log.assigned_to_name}</p>}
              </div>
              <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                {log.status !== 'resolved' && (
                  <>
                    <select defaultValue={log.assigned_to || ''} onChange={e => update(log._id, { assigned_to: e.target.value })}
                      className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                      data-testid={`assign-maintenance-${log._id}`}>
                      <option value="">Assign to staff</option>
                      {staff.map(s => <option key={s._id} value={s._id}>{s.name} ({s.role})</option>)}
                    </select>
                    <button onClick={() => update(log._id, { status: 'in_progress' })}
                      className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-medium hover:bg-yellow-200 transition-colors"
                      data-testid={`in-progress-${log._id}`}>
                      Mark In Progress
                    </button>
                    <button onClick={() => update(log._id, { status: 'resolved' })}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors"
                      data-testid={`resolve-maintenance-${log._id}`}>
                      <CheckCircle className="h-3 w-3" /> Resolved
                    </button>
                  </>
                )}
                {log.status === 'resolved' && log.resolved_at && (
                  <p className="text-xs text-green-600">Resolved: {new Date(log.resolved_at).toLocaleDateString('en-IN')}</p>
                )}
              </div>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-center py-16 text-[#6B7280]">
            <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No maintenance issues</p>
          </div>
        )}
      </div>
    </div>
  );
}
