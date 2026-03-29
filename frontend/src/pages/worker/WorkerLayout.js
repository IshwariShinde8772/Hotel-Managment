import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardSidebar from '../../components/common/Sidebar';
import { CheckSquare, AlertTriangle, Calendar } from 'lucide-react';

const navItems = [
  { path: '/worker/tasks', label: 'My Tasks', icon: <CheckSquare className="h-4 w-4" /> },
  { path: '/worker/report', label: 'Report Issue', icon: <AlertTriangle className="h-4 w-4" /> },
  { path: '/worker/schedule', label: 'My Schedule', icon: <Calendar className="h-4 w-4" /> },
];

export default function WorkerLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar navItems={navItems} title="Worker" />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
