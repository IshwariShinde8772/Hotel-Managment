import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardSidebar from '../../components/common/Sidebar';
import { LayoutDashboard, BedDouble, Users, CalendarDays, BarChart2, Package, Wrench, MessageSquare, HelpCircle, UserCircle, Settings } from 'lucide-react';

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { path: '/admin/rooms', label: 'Manage Rooms', icon: <BedDouble className="h-4 w-4" /> },
  { path: '/admin/staff', label: 'Manage Staff', icon: <Users className="h-4 w-4" /> },
  { path: '/admin/bookings', label: 'All Bookings', icon: <CalendarDays className="h-4 w-4" /> },
  { path: '/admin/reports', label: 'Reports', icon: <BarChart2 className="h-4 w-4" /> },
  { path: '/admin/inventory', label: 'Inventory', icon: <Package className="h-4 w-4" /> },
  { path: '/admin/maintenance', label: 'Maintenance', icon: <Wrench className="h-4 w-4" /> },
  { path: '/admin/feedback', label: 'Feedback', icon: <MessageSquare className="h-4 w-4" /> },
  { path: '/admin/enquiries', label: 'Enquiries', icon: <HelpCircle className="h-4 w-4" /> },
  { path: '/admin/customers', label: 'Customers', icon: <UserCircle className="h-4 w-4" /> },
  { path: '/admin/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar navItems={navItems} title="Admin" />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
