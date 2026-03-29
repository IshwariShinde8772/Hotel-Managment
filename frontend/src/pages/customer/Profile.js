import React, { useState, useEffect } from 'react';
import { staffApi } from '../../api/admin';
import { useAuth } from '../../store/authStore';
import { User, Save } from 'lucide-react';

export default function Profile() {
  const { user, login, token } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '', phone_no: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    staffApi.myProfile().then(r => { setProfile(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await staffApi.updateProfile({ name: profile.name, email: profile.email });
      login({ ...user, name: profile.name }, token);
      setMsg('Profile updated successfully');
    } catch (e) {
      setMsg('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="animate-pulse h-48 bg-gray-200 rounded-xl" />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1B1B1B] mb-6">My Profile</h1>
      <div className="max-w-md">
        <div className="bg-white rounded-xl shadow-sm border border-black/5 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-[#2D6A4F] rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="font-bold text-lg text-[#1B1B1B]">{profile.name || 'Guest'}</p>
              <p className="text-sm text-[#6B7280] capitalize">{user?.role}</p>
            </div>
          </div>

          {msg && (
            <div className={`text-sm px-4 py-2 rounded-lg mb-4 ${msg.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Full Name</label>
              <input type="text" value={profile.name || ''} onChange={e => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="profile-name-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Email</label>
              <input type="email" value={profile.email || ''} onChange={e => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                data-testid="profile-email-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1B1B1B] mb-1.5">Phone</label>
              <input type="text" value={profile.phone_no || ''} readOnly
                className="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-sm text-[#6B7280]" />
            </div>
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 bg-[#E76F00] hover:bg-[#C45E00] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
              data-testid="save-profile-button">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
