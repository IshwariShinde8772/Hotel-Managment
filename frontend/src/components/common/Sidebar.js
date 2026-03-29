import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { Hotel, LogOut, Menu, X } from 'lucide-react';

export default function DashboardSidebar({ navItems, title }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/20">
        <div className="flex items-center gap-2">
          <Hotel className="h-6 w-6 text-[#E76F00]" />
          <div>
            <p className="font-bold text-white text-sm">Panchavati Hotel</p>
            <p className="text-white/60 text-xs capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
      <div className="p-3 border-b border-white/20">
        <p className="text-white font-medium text-sm truncate">{user?.name || user?.email}</p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                active ? 'bg-[#E76F00] text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
              data-testid={`sidebar-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/20">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full text-white/80 hover:bg-white/10 rounded-md text-sm transition-colors"
          data-testid="sidebar-logout-button"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden bg-[#2D6A4F] text-white flex items-center justify-between px-4 py-3 fixed top-0 left-0 right-0 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <Hotel className="h-5 w-5 text-[#E76F00]" />
          <span className="font-bold text-sm">Panchavati — {title}</span>
        </div>
        <button onClick={() => setOpen(!open)} data-testid="mobile-sidebar-toggle">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-64 bg-[#2D6A4F] h-full shadow-xl z-50">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col w-64 bg-[#2D6A4F] h-screen fixed left-0 top-0 z-30 shadow-xl">
        <SidebarContent />
      </div>
    </>
  );
}
