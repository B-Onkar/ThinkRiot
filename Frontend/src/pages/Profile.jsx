import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../routes/Landingpg/Navbar';
import { LogOut, Key, Trophy, Swords, Zap, Activity, CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { BASE_URL } from '../config';
import DebateImprovementGuide from '../components/Profile/DebateImprovementGuide';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
          navigate('/sign-in');
          return;
        }
        const user = JSON.parse(userStr);

        const res = await fetch(`${BASE_URL}/profile.php?action=full_profile&user_id=${user.id}`);
        const data = await res.json();

        if (data.success) {
          setProfile(data.profile);
        } else {
          setError(data.message || 'Failed to load profile');
        }
      } catch (err) {
        setError('Network error. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/sign-in');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const currentPassword = e.target.currentPassword.value;
    const newPassword = e.target.newPassword.value;
    const user = JSON.parse(localStorage.getItem('user'));

    try {
      const res = await fetch(`${BASE_URL}/change-password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          current_password: currentPassword,
          new_password: newPassword
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Password changed successfully');
        e.target.reset();
      } else {
        alert(data.message || 'Failed to change password');
      }
    } catch (err) {
      alert('Network error while changing password');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#030412] text-white flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-white/10 border-t-aqua rounded-full animate-spin mb-4" />
          <p className="text-gray-400 tracking-widest text-sm uppercase">Loading Profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#030412] text-white flex items-center justify-center">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030412] text-white overflow-x-hidden pb-20 relative">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] max-w-[500px] border-[5px] border-aqua/30 rounded-full blur-[100px] opacity-30 select-none pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] max-w-[500px] border-[5px] border-lavender/30 rounded-full blur-[100px] opacity-30 select-none pointer-events-none" />

      <Navbar />

      <main className="relative z-10 pt-20 px-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#111] border border-white/10 rounded-3xl p-8 mb-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-[0_0_40px_rgba(0,255,255,0.05)]"
        >
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-aqua to-lavender flex items-center justify-center text-3xl font-bold shadow-[0_0_20px_rgba(0,255,255,0.3)]">
              {profile?.full_name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">{profile?.full_name}</h1>
              <p className="text-gray-400">@{profile?.username} • {profile?.email}</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <div className="text-center bg-[#0a0a0a] border border-white/5 px-6 py-3 rounded-2xl">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Level</p>
              <p className="text-2xl font-bold text-aqua">{profile?.level}</p>
            </div>
            <div className="text-center bg-[#0a0a0a] border border-white/5 px-6 py-3 rounded-2xl">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Global Rank</p>
              <p className="text-2xl font-bold text-lavender">#{profile?.rank}</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="space-y-8 lg:col-span-1">
            {/* Stats Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#111] border border-white/10 rounded-3xl p-6"
            >
              <h3 className="text-xl font-light tracking-wide mb-6 flex items-center gap-2"><Activity className="text-aqua" /> Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 text-gray-400"><Swords size={18} /> Debates</div>
                  <div className="text-xl font-bold">{profile?.total_debates}</div>
                </div>
                <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 text-gray-400"><Trophy size={18} className="text-yellow-500"/> Wins</div>
                  <div className="text-xl font-bold">{profile?.total_wins}</div>
                </div>
                <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 text-gray-400"><Zap size={18} className="text-lavender"/> Total XP</div>
                  <div className="text-xl font-bold">{profile?.exp}</div>
                </div>
              </div>
            </motion.div>

            {/* AI Models Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-[#111] border border-white/10 rounded-3xl p-6"
            >
              <h3 className="text-xl font-light tracking-wide mb-6">AI Model Usage</h3>
              <div className="space-y-3">
                {profile?.models?.length > 0 ? profile.models.map((m, i) => (
                  <div key={i} className="flex justify-between items-center bg-[#0a0a0a] px-4 py-3 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 font-mono w-4">#{i + 1}</span>
                      <span className="text-gray-300 font-medium text-sm">{m.model_name}</span>
                    </div>
                    <span className="text-xs bg-white/10 px-2 py-1 rounded-md text-gray-400">{m.usage_count} times</span>
                  </div>
                )) : <p className="text-gray-500 text-sm">No models used yet.</p>}
              </div>
            </motion.div>

            {/* Account Settings */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-[#111] border border-white/10 rounded-3xl p-6"
            >
              <h3 className="text-xl font-light tracking-wide mb-6 flex items-center gap-2"><Key className="text-gray-400" /> Account</h3>
              <form onSubmit={handlePasswordChange} className="space-y-4 mb-6">
                <input 
                  type="password" 
                  name="currentPassword" 
                  placeholder="Current Password" 
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-aqua transition-colors"
                  required 
                />
                <input 
                  type="password" 
                  name="newPassword" 
                  placeholder="New Password" 
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-aqua transition-colors"
                  required 
                />
                <button type="submit" className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors text-sm font-medium">
                  Update Password
                </button>
              </form>
              <button 
                onClick={handleLogout}
                className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-colors text-sm font-medium flex items-center justify-center gap-2"
              >
                <LogOut size={16} /> Logout
              </button>
            </motion.div>
          </div>

          {/* Right Column - Debate History & Guide */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-[#111] border border-white/10 rounded-3xl p-6"
            >
              <h3 className="text-xl font-light tracking-wide mb-6">Debate History</h3>
              {profile?.history?.length > 0 ? (
                <div className="space-y-4 max-h-[985px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                  {profile.history.map((h, i) => (
                    <div key={i} className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                      <div className="flex justify-between items-start mb-4">
                        <div className="max-w-[70%]">
                          <h4 className="text-lg font-medium text-white mb-1 leading-snug">{h.topic}</h4>
                          <p className="text-xs text-gray-500">vs {h.model_name} • {new Date(h.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${
                            h.user_total ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                          }`}>
                            {h.user_total ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                            {h.user_total ? 'Valid' : 'Incomplete'}
                          </div>
                          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            h.winner === 'user' ? 'bg-aqua/10 text-aqua border border-aqua/20' : 
                            h.winner === 'ai' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                            'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                          }`}>
                            {h.winner === 'user' ? 'Victory' : h.winner === 'ai' ? 'Defeat' : 'Tie'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 border-t border-white/5 pt-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Your Score</span>
                          <span className="text-lg font-bold text-white">{h.user_total || '--'}</span>
                        </div>
                        <div className="w-px h-8 bg-white/10"></div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">AI Score</span>
                          <span className="text-lg font-bold text-gray-400">{h.ai_total || '--'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <Swords size={48} className="opacity-20 mb-4" />
                  <p>No debates found. Step into the arena!</p>
                </div>
              )}
            </motion.div>

            {/* Performance Guide Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <DebateImprovementGuide 
                scores={profile?.history?.[0]?.metrics ? {
                  logic: profile.history[0].metrics.logic || 50,
                  evidence: profile.history[0].metrics.evidence || 50,
                  consistency: profile.history[0].metrics.consistency || 50,
                  persuasiveness: profile.history[0].metrics.persuasiveness || 50,
                  emotional_control: profile.history[0].metrics.emotional_control || 50,
                  fallacies: profile.history[0].metrics.fallacies || 0
                } : null}
              />
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
