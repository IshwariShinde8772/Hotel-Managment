import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { useLanguage } from '../../contexts/LanguageContext';
import { Menu, X, LogIn, Globe } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, switchLang, t } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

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
            <div className="w-10 h-10 rounded-full bg-[#2D6A4F] flex items-center justify-center text-white font-bold text-lg shadow-md shrink-0">
              P
            </div>
            <div className="hidden sm:block">
              <p className="font-bold text-[#1B1B1B] text-sm leading-tight whitespace-nowrap">Panchavati Hotel</p>
              <p className="text-xs text-[#6B7280] leading-tight whitespace-nowrap">Nashik, Maharashtra</p>
            </div>
            <div className="sm:hidden">
              <p className="font-bold text-[#1B1B1B] text-sm leading-tight whitespace-nowrap">Panchavati Hotel</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-[#1B1B1B]">
            <Link to="/" className="hover:text-[#E76F00] transition-colors">{t('nav_home')}</Link>
            <Link to="/rooms" className="hover:text-[#E76F00] transition-colors">{t('nav_rooms')}</Link>
            <Link to="/about" className="hover:text-[#E76F00] transition-colors">{t('nav_about')}</Link>
            <Link to="/contact" className="hover:text-[#E76F00] transition-colors">{t('nav_contact')}</Link>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 text-sm">
              <Globe className="h-4 w-4 text-[#6B7280]" />
              {['EN', 'HI', 'MR'].map(l => (
                <button
                  key={l}
                  onClick={() => switchLang(l)}
                  data-testid={`lang-btn-${l.toLowerCase()}`}
                  className={`px-2 py-0.5 rounded text-xs font-bold transition-all duration-200 ${
                    lang === l
                      ? 'bg-[#2D6A4F] text-white shadow-sm scale-105'
                      : 'text-[#6B7280] hover:text-[#1B1B1B] hover:bg-gray-100'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath()}
                  className="flex items-center gap-1.5 border border-[#2D6A4F] text-[#2D6A4F] text-sm px-4 py-1.5 rounded-lg hover:bg-[#2D6A4F] hover:text-white transition-colors font-medium"
                  data-testid="dashboard-btn"
                >
                  {t('nav_dashboard')}
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm font-semibold px-5 py-1.5 rounded-lg transition-colors"
                  data-testid="nav-logout-button"
                >
                  {t('nav_logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 border border-gray-300 text-[#1B1B1B] text-sm px-4 py-1.5 rounded-lg hover:border-[#2D6A4F] hover:text-[#2D6A4F] transition-colors font-medium"
                  data-testid="nav-login-link"
                >
                  <LogIn className="h-4 w-4" /> {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  className="bg-[#E76F00] hover:bg-[#C45E00] text-white text-sm font-semibold px-5 py-1.5 rounded-lg transition-colors"
                  data-testid="nav-register-link"
                >
                  {t('nav_book_now')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-[#1B1B1B] p-1"
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 pt-3 flex flex-col gap-1">
            {[
              ['/', t('nav_home')],
              ['/rooms', t('nav_rooms')],
              ['/about', t('nav_about')],
              ['/contact', t('nav_contact')]
            ].map(([path, label]) => (
              <Link
                key={path}
                to={path}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg hover:bg-gray-50 text-sm font-medium text-[#1B1B1B]"
              >
                {label}
              </Link>
            ))}

            {/* Mobile language switcher */}
            <div className="flex items-center gap-2 px-3 pt-2 pb-1">
              <Globe className="h-4 w-4 text-[#6B7280]" />
              {['EN', 'HI', 'MR'].map(l => (
                <button
                  key={l}
                  onClick={() => switchLang(l)}
                  data-testid={`mobile-lang-btn-${l.toLowerCase()}`}
                  className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                    lang === l ? 'bg-[#2D6A4F] text-white' : 'border border-gray-300 text-[#6B7280]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath()}
                  onClick={() => setMenuOpen(false)}
                  className="mx-3 mt-1 py-2 px-3 rounded-lg border border-[#2D6A4F] text-[#2D6A4F] text-sm font-medium text-center"
                >
                  {t('nav_dashboard')}
                </Link>
                <button
                  onClick={handleLogout}
                  className="mx-3 mt-1 text-sm font-semibold text-white bg-[#E76F00] py-2 rounded-lg"
                >
                  {t('nav_logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="mx-3 mt-1 py-2 text-sm font-medium border border-gray-300 rounded-lg text-center"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="mx-3 mt-1 bg-[#E76F00] text-white px-3 py-2 rounded-lg text-sm font-semibold text-center"
                >
                  {t('nav_book_now')}
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
