import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { CalendarDays, User, MessageSquare, LogOut, Hotel } from 'lucide-react';
import DashboardSidebar from '../../components/common/Sidebar';

const navItems = [
  { path: '/my-bookings', label: 'My Bookings', icon: <CalendarDays className="h-4 w-4" /> },
  { path: '/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  { path: '/my-feedback', label: 'Feedback', icon: <MessageSquare className="h-4 w-4" /> },
];

export default function CustomerLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar navItems={navItems} title="Customer" />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
