import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { Menu, X, LogIn, Globe } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState('EN');

  const dashboardPath = () => {
    const map = {
      admin: '/admin/dashboard', manager: '/admin/dashboard',
      receptionist: '/receptionist/dashboard',
      housekeeping: '/worker/tasks', kitchen: '/worker/tasks', server: '/worker/tasks',
      customer: '/my-bookings'
    };
    return map[user?.role] || '/';
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#2D6A4F] flex items-center justify-center text-white font-bold text-lg shadow-md">
              P
            </div>
            <div>
              <p className="font-bold text-[#1B1B1B] text-base leading-tight">Panchavati Hotel</p>
              <p className="text-xs text-[#6B7280] leading-tight">Nashik</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-[#1B1B1B]">
            <Link to="/" className="hover:text-[#E76F00] transition-colors">Home</Link>
            <Link to="/rooms" className="hover:text-[#E76F00] transition-colors">Rooms</Link>
            <Link to="/about" className="hover:text-[#E76F00] transition-colors">About</Link>
            <Link to="/contact" className="hover:text-[#E76F00] transition-colors">Contact</Link>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 text-sm">
              <Globe className="h-4 w-4 text-[#6B7280]" />
              {['EN', 'HI', 'MR'].map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold transition-colors ${lang === l ? 'bg-[#2D6A4F] text-white' : 'text-[#6B7280] hover:text-[#1B1B1B]'}`}>
                  {l}
                </button>
              ))}
            </div>

            {isAuthenticated ? (
              <>
                <Link to={dashboardPath()}
                  className="flex items-center gap-1.5 border border-[#2D6A4F] text-[#2D6A4F] text-sm px-4 py-1.5 rounded-lg hover:bg-[#2D6A4F] hover:text-white transition-colors font-medium"
                  data-testid="dashboard-btn">
                  Dashboard
                </Link>
                <button onClick={handleLogout}
                  className="bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm font-semibold px-5 py-1.5 rounded-lg transition-colors"
                  data-testid="nav-logout-button">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login"
                  className="flex items-center gap-1.5 border border-gray-300 text-[#1B1B1B] text-sm px-4 py-1.5 rounded-lg hover:border-[#2D6A4F] hover:text-[#2D6A4F] transition-colors font-medium"
                  data-testid="nav-login-link">
                  <LogIn className="h-4 w-4" /> Login
                </Link>
                <Link to="/register"
                  className="bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm font-semibold px-5 py-1.5 rounded-lg transition-colors"
                  data-testid="nav-register-link">
                  Book Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden text-[#1B1B1B]" onClick={() => setMenuOpen(!menuOpen)} data-testid="mobile-menu-toggle">
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 pt-3 flex flex-col gap-2">
            {[['/', 'Home'], ['/rooms', 'Rooms'], ['/about', 'About'], ['/contact', 'Contact']].map(([path, label]) => (
              <Link key={path} to={path} onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium text-[#1B1B1B]">{label}</Link>
            ))}
            <div className="flex gap-2 px-3 pt-1">
              {['EN', 'HI', 'MR'].map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className={`px-3 py-1 rounded text-xs font-semibold ${lang === l ? 'bg-[#2D6A4F] text-white' : 'border border-gray-300 text-[#6B7280]'}`}>{l}</button>
              ))}
            </div>
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath()} onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium">Dashboard</Link>
                <button onClick={handleLogout} className="text-left px-3 py-2 text-sm font-medium text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="px-3 py-2 text-sm font-medium border border-gray-300 rounded-lg text-center">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="bg-[#E76F00] text-white px-3 py-2 rounded-lg text-sm font-semibold text-center">Book Now</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const dashboardPath = () => {
    const map = {
      admin: '/admin/dashboard',
      manager: '/admin/dashboard',
      receptionist: '/receptionist/dashboard',
      housekeeping: '/worker/tasks',
      kitchen: '/worker/tasks',
      server: '/worker/tasks',
      customer: '/my-bookings'
    };
    return map[user?.role] || '/';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-[#2D6A4F] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Hotel className="h-6 w-6 text-[#E76F00]" />
            <span>Grand Stay</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-[#E76F00] transition-colors">Home</Link>
            <Link to="/rooms" className="hover:text-[#E76F00] transition-colors">Rooms</Link>
            <Link to="/about" className="hover:text-[#E76F00] transition-colors">About</Link>
            <Link to="/contact" className="hover:text-[#E76F00] transition-colors">Contact</Link>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-md hover:bg-white/20 transition-colors"
                  data-testid="user-menu-button"
                >
                  <User className="h-4 w-4" />
                  <span className="text-sm">{user?.name || user?.email}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-50 text-[#1B1B1B]">
                    <Link to={dashboardPath()} onClick={() => setDropOpen(false)} className="block px-4 py-2 text-sm hover:bg-[#D8F3DC] transition-colors" data-testid="dashboard-link">Dashboard</Link>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm hover:bg-[#D8F3DC] transition-colors flex items-center gap-2" data-testid="logout-button">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm hover:text-[#E76F00] transition-colors" data-testid="nav-login-link">Login</Link>
                <Link to="/register" className="bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm px-4 py-2 rounded-md transition-colors" data-testid="nav-register-link">Book Now</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} data-testid="mobile-menu-toggle">
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-2">
            <Link to="/" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded hover:bg-white/10 transition-colors">Home</Link>
            <Link to="/rooms" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded hover:bg-white/10 transition-colors">Rooms</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded hover:bg-white/10 transition-colors">About</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded hover:bg-white/10 transition-colors">Contact</Link>
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath()} onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded hover:bg-white/10 transition-colors">Dashboard</Link>
                <button onClick={handleLogout} className="text-left px-3 py-2 rounded hover:bg-white/10 transition-colors" data-testid="mobile-logout-button">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded hover:bg-white/10 transition-colors">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="bg-[#E76F00] text-white px-3 py-2 rounded hover:bg-[#C45E00] transition-colors">Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
