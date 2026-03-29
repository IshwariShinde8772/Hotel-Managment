import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { authApi } from '../../api/auth';
import { Hotel, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Navbar from '../../components/common/Navbar';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const getDashboard = (role) => {
    const map = {
      admin: '/admin/dashboard', manager: '/admin/dashboard',
      receptionist: '/receptionist/dashboard',
      housekeeping: '/worker/tasks', kitchen: '/worker/tasks', server: '/worker/tasks',
      customer: '/my-bookings'
    };
    return map[role] || '/';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.login(form);
      login(res.data.user, res.data.token);
      navigate(from || getDashboard(res.data.user.role));
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#D8F3DC]">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-black/5">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-3">
                <div className="bg-[#2D6A4F] p-3 rounded-full">
                  <Hotel className="h-7 w-7 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-[#1B1B1B]">Welcome Back</h1>
              <p className="text-[#6B7280] text-sm mt-1">Sign in to your account</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-5 text-sm" data-testid="login-error">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] transition-shadow"
                  placeholder="your@email.com"
                  data-testid="email-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] pr-10 transition-shadow"
                    placeholder="••••••••"
                    data-testid="password-input"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60 mt-2"
                data-testid="login-submit-button"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-[#6B7280] mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#2D6A4F] font-semibold hover:underline" data-testid="register-link">Create one</Link>
            </p>

            <div className="mt-6 p-4 bg-[#D8F3DC] rounded-lg text-xs text-[#6B7280] space-y-1">
              <p className="font-medium text-[#2D6A4F] mb-2">Demo Credentials:</p>
              <p><strong>Admin:</strong> admin@hotel.com / admin123</p>
              <p><strong>Receptionist:</strong> john@hotel.com / recep123</p>
              <p><strong>Worker:</strong> ravi@hotel.com / worker123</p>
              <p><strong>Customer:</strong> amit@example.com / test123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
