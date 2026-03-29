import React from 'react';
import { useAuth } from '../../store/authStore';
import { Calendar } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

export default function WorkerSchedule() {
  const { user } = useAuth();
  const today = new Date().getDay();

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">My Schedule</h1>
      <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Calendar className="h-5 w-5 text-[#2D6A4F]" />
          <h2 className="font-semibold text-[#1B1B1B]">Weekly Schedule — {user?.name}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="w-20 py-2 px-3 text-left text-xs font-semibold text-[#6B7280]">Time</th>
                {DAYS.map((d, i) => (
                  <th key={d} className={`py-2 px-3 text-center text-xs font-semibold ${i + 1 === today ? 'text-[#E76F00] bg-[#FFF3E0] rounded-t-lg' : 'text-[#6B7280]'}`}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map((h, hi) => (
                <tr key={h} className="border-t border-gray-100">
                  <td className="py-3 px-3 text-xs text-[#6B7280] font-medium">{h}</td>
                  {DAYS.map((d, di) => {
                    const isToday = di + 1 === today;
                    const isShift = di < 5 && hi >= 1 && hi <= 5;
                    return (
                      <td key={d} className={`py-3 px-3 text-center ${isToday ? 'bg-[#FFF3E0]' : ''}`}>
                        {isShift && (
                          <div className={`mx-auto w-16 h-6 rounded text-xs flex items-center justify-center font-medium
                            ${isToday && hi === 3 ? 'bg-[#E76F00] text-white' : 'bg-[#D8F3DC] text-[#2D6A4F]'}`}>
                            {isToday && hi === 3 ? 'Now' : 'Shift'}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex gap-4 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#D8F3DC] rounded" /> Scheduled Shift</div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#E76F00] rounded" /> Current Hour</div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#FFF3E0] rounded" /> Today</div>
        </div>
      </div>
    </div>
  );
}
