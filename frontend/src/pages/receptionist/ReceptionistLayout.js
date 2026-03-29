import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardSidebar from '../../components/common/Sidebar';
import { LayoutDashboard, CalendarDays, Grid, FileText, UserPlus, Wrench } from 'lucide-react';

const navItems = [
  { path: '/receptionist/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { path: '/receptionist/bookings', label: 'Bookings', icon: <CalendarDays className="h-4 w-4" /> },
  { path: '/receptionist/rooms', label: 'Room Grid', icon: <Grid className="h-4 w-4" /> },
  { path: '/receptionist/bill', label: 'Bill Generator', icon: <FileText className="h-4 w-4" /> },
  { path: '/receptionist/walkin', label: 'Walk-in Booking', icon: <UserPlus className="h-4 w-4" /> },
  { path: '/receptionist/maintenance', label: 'Maintenance', icon: <Wrench className="h-4 w-4" /> },
];

export default function ReceptionistLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar navItems={navItems} title="Reception" />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
