import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../../config';

const ProfileModal = ({ isOpen, onClose }) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // User data from localStorage
  const [user, setUser] = useState(null);

  // Stats from API
  const [stats, setStats] = useState({ debates: 0, avg_score: 0, win_streak: 0 });

  useEffect(() => {
    if (!isOpen) return;
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
      if (userData?.id) {
        fetchStats(userData.id);
      }
    } catch { setUser(null); }
  }, [isOpen]);

  const fetchStats = async (userId) => {
    try {
      const res = await fetch(`${BASE_URL}/profile.php?action=stats&user_id=${userId}`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Failed to fetch profile stats:', e);
    }
  };

  const handleChangePassword = async () => {
    setPasswordMsg({ type: '', text: '' });

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'All fields are required' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 8 characters' });
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/change-password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id,
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPasswordMsg({ type: 'success', text: 'Password changed successfully!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setIsChangingPassword(false), 1500);
      } else {
        setPasswordMsg({ type: 'error', text: data.message || 'Failed to change password' });
      }
    } catch {
      setPasswordMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSave = () => {
    if (isChangingPassword) {
      handleChangePassword();
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/60 backdrop-blur-sm flex items-center justify-center transition-all duration-300">
      <div className="absolute inset-0 cursor-default" onClick={onClose}></div>
      <div className="bg-[#0a0a0a]/90 border border-[#1f1f1f] w-full max-w-md rounded-3xl p-8 relative shadow-2xl backdrop-blur-md z-10 max-h-[90vh] overflow-y-auto scrollbar-hide">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer transition-colors"
          onClick={onClose}
        >
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-full p-1 border-2 border-white/20 mb-4 relative group cursor-pointer">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-aqua/30 to-lavender/30 flex items-center justify-center text-2xl font-bold text-white">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : '?'}
            </div>
            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="material-symbols-outlined text-white text-sm">camera_alt</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest ml-1">Display Name</label>
            <input type="text" value={user?.full_name || ''} readOnly className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white mt-1 focus:outline-none focus:border-gray-500 transition-colors cursor-default" />
          </div>
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest ml-1">Username</label>
            <input type="text" value={user?.username ? `@${user.username}` : ''} readOnly className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white mt-1 focus:outline-none focus:border-gray-500 transition-colors cursor-default" />
          </div>
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest ml-1">Email ID</label>
            <input type="email" value={user?.email || ''} readOnly className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white mt-1 focus:outline-none focus:border-gray-500 transition-colors cursor-default" />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-[#111] p-3 rounded-2xl border border-[#2a2a2a] text-center">
              <div className="text-2xl text-white font-light">{stats.debates}</div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mt-1">Debates</div>
            </div>
            <div className="bg-[#111] p-3 rounded-2xl border border-[#2a2a2a] text-center">
              <div className="text-2xl text-white font-light">{stats.avg_score}</div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mt-1">Avg Score</div>
            </div>
            <div className="bg-[#111] p-3 rounded-2xl border border-[#2a2a2a] text-center">
              <div className="text-2xl text-white font-light">{stats.win_streak}</div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mt-1">Win Streak</div>
            </div>
          </div>

          {!isChangingPassword ? (
            <button
              onClick={() => { setIsChangingPassword(true); setPasswordMsg({ type: '', text: '' }); }}
              className="w-full py-3 mt-4 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-gray-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 tracking-wide"
            >
              <span className="material-symbols-outlined text-[18px]">lock_reset</span>
              Change Password
            </button>
          ) : (
            <div className="space-y-3 mt-4 p-4 bg-[#111] rounded-2xl border border-[#2a2a2a]">
              <input
                type="password"
                placeholder="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-500 transition-colors"
              />
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-500 transition-colors"
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-500 transition-colors"
              />
              {passwordMsg.text && (
                <p className={`text-xs px-2 py-1.5 rounded-lg ${passwordMsg.type === 'error' ? 'text-red-400 bg-red-900/20' : 'text-green-400 bg-green-900/20'}`}>
                  {passwordMsg.text}
                </p>
              )}
            </div>
          )}

          <div className="flex gap-3 mt-6 pt-4 border-t border-[#1f1f1f]">
            <button onClick={() => { onClose(); setIsChangingPassword(false); setPasswordMsg({ type: '', text: '' }); }} className="flex-1 py-2.5 rounded-xl border border-[#2a2a2a] text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium tracking-wide">Cancel</button>
            <button
              onClick={handleSave}
              disabled={passwordLoading}
              className="flex-1 py-2.5 rounded-xl bg-white text-black hover:bg-gray-200 transition-colors text-sm font-medium tracking-wide shadow-lg disabled:opacity-50"
            >
              {passwordLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;