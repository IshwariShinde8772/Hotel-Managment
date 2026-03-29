import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import { authApi } from '../../api/auth';
import { Hotel, AlertCircle } from 'lucide-react';
import Navbar from '../../components/common/Navbar';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone_no: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register({ name: form.name, email: form.email, phone_no: form.phone_no, password: form.password });
      login(res.data.user, res.data.token);
      navigate('/my-bookings');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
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
              <h1 className="text-2xl font-bold text-[#1B1B1B]">Create Account</h1>
              <p className="text-[#6B7280] text-sm mt-1">Join Panchavati Hotel, Nashik</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-5 text-sm" data-testid="register-error">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe', testid: 'name-input' },
                { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@example.com', testid: 'email-input' },
                { key: 'phone_no', label: 'Phone Number', type: 'tel', placeholder: '+91 98765 43210', testid: 'phone-input' },
                { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••', testid: 'password-input' },
                { key: 'confirm', label: 'Confirm Password', type: 'password', placeholder: '••••••••', testid: 'confirm-password-input' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">{field.label}</label>
                  <input
                    type={field.type}
                    required
                    value={form[field.key]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] transition-shadow"
                    placeholder={field.placeholder}
                    data-testid={field.testid}
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60 mt-2"
                data-testid="register-submit-button"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-[#6B7280] mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-[#2D6A4F] font-semibold hover:underline" data-testid="login-link">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
