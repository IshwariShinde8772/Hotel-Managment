import React, { useState, useEffect } from 'react';
import { staffApi } from '../../api/admin';
import { CheckCircle, Clock, Loader } from 'lucide-react';

const PRIORITY_COLORS = { normal: 'bg-blue-100 text-blue-700', high: 'bg-orange-100 text-orange-700', urgent: 'bg-red-100 text-red-700' };
const STATUS_ICONS = { pending: <Clock className="h-4 w-4 text-yellow-500" />, in_progress: <Loader className="h-4 w-4 text-blue-500" />, done: <CheckCircle className="h-4 w-4 text-green-500" /> };
const TYPE_COLORS = { cleaning: 'bg-green-50 text-green-700', service: 'bg-blue-50 text-blue-700', delivery: 'bg-purple-50 text-purple-700', inspection: 'bg-orange-50 text-orange-700' };

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchTasks = () => {
    staffApi.myTasks().then(r => { setTasks(r.data.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); }, []);

  const updateStatus = async (taskId, status) => {
    setUpdating(taskId);
    try {
      await staffApi.updateTask(taskId, { status });
      setMsg(status === 'done' ? 'Task completed!' : 'Status updated');
      fetchTasks();
    } catch (e) { setMsg('Update failed'); }
    setUpdating(null);
  };

  const pending = tasks.filter(t => t.status === 'pending');
  const inProgress = tasks.filter(t => t.status === 'in_progress');
  const done = tasks.filter(t => t.status === 'done');

  const TaskCard = ({ task }) => (
    <div className="bg-white rounded-xl shadow-sm border border-black/5 p-4 border-l-4 border-l-[#E76F00]" data-testid={`task-${task._id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {STATUS_ICONS[task.status]}
            <h3 className="font-semibold text-[#1B1B1B] text-sm">{task.title}</h3>
            {task.room_number && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">Room {task.room_number}</span>}
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${TYPE_COLORS[task.task_type] || 'bg-gray-100'}`}>{task.task_type}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${PRIORITY_COLORS[task.priority] || 'bg-gray-100'}`}>{task.priority}</span>
          </div>
          {task.description && <p className="text-xs text-[#6B7280] mb-2">{task.description}</p>}
          {task.due_time && <p className="text-xs text-[#6B7280]">Due: {new Date(task.due_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          {task.status === 'pending' && (
            <button onClick={() => updateStatus(task._id, 'in_progress')} disabled={updating === task._id}
              className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-medium hover:bg-yellow-200 transition-colors disabled:opacity-60"
              data-testid={`start-task-${task._id}`}>
              Start
            </button>
          )}
          {task.status === 'in_progress' && (
            <button onClick={() => updateStatus(task._id, 'done')} disabled={updating === task._id}
              className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors disabled:opacity-60"
              data-testid={`complete-task-${task._id}`}>
              Complete
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">My Tasks</h1>
      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}</div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-20">
          <CheckCircle className="h-16 w-16 mx-auto mb-4 text-[#2D6A4F] opacity-30" />
          <p className="text-[#6B7280] text-lg">No tasks assigned</p>
          <p className="text-sm text-[#6B7280]">Check back later</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pending.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#6B7280] uppercase tracking-wide mb-3">Pending ({pending.length})</h2>
              <div className="space-y-3">{pending.map(t => <TaskCard key={t._id} task={t} />)}</div>
            </div>
          )}
          {inProgress.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#6B7280] uppercase tracking-wide mb-3">In Progress ({inProgress.length})</h2>
              <div className="space-y-3">{inProgress.map(t => <TaskCard key={t._id} task={t} />)}</div>
            </div>
          )}
          {done.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[#6B7280] uppercase tracking-wide mb-3">Completed ({done.length})</h2>
              <div className="space-y-3 opacity-60">{done.map(t => <TaskCard key={t._id} task={t} />)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
