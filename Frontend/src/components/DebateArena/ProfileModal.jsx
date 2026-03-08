import React, { useState } from 'react';

const ProfileModal = ({ isOpen, onClose }) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);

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
            <img alt="User Profile" className="w-full h-full rounded-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxiSN0JBYbo2hDD2m7Xjk321NomuDmWPgUAnXc-uydJFtC9F5CUPga-zXgtFJRHcJ6PXnZgthuVDQTkY0R3Tg18OCbdvNZ_7ipxQZFxI8WpB5lBwPNM-SV-DPPQOY7oc2_PdOIa08mBXIklLp-ZooKoqi5szh8c8drACyZD3Cx8D0Ip2hNVzMCEfAl63g4slrbAyrm1KFi2haYN0fLqW5dTPyKLBImHPxeBqZezOa32jDIwaHtMhLOEAZGxNTO3pvoavj4jv4G4ps" />
            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="material-symbols-outlined text-white text-sm">camera_alt</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest ml-1">Display Name</label>
            <input type="text" defaultValue="Alex Doe" className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white mt-1 focus:outline-none focus:border-gray-500 transition-colors" />
          </div>
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest ml-1">Username</label>
            <input type="text" defaultValue="@alexdoe" className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white mt-1 focus:outline-none focus:border-gray-500 transition-colors" />
          </div>
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest ml-1">Email ID</label>
            <input type="email" defaultValue="alex.doe@example.com" className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white mt-1 focus:outline-none focus:border-gray-500 transition-colors" />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-[#111] p-3 rounded-2xl border border-[#2a2a2a] text-center">
              <div className="text-2xl text-white font-light">42</div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mt-1">Debates</div>
            </div>
            <div className="bg-[#111] p-3 rounded-2xl border border-[#2a2a2a] text-center">
              <div className="text-2xl text-white font-light">8.8</div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mt-1">Avg Score</div>
            </div>
            <div className="bg-[#111] p-3 rounded-2xl border border-[#2a2a2a] text-center">
              <div className="text-2xl text-white font-light">5</div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider mt-1">Win Streak</div>
            </div>
          </div>

          {!isChangingPassword ? (
            <button
              onClick={() => setIsChangingPassword(true)}
              className="w-full py-3 mt-4 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-gray-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 tracking-wide"
            >
              <span className="material-symbols-outlined text-[18px]">lock_reset</span>
              Change Password
            </button>
          ) : (
            <div className="space-y-3 mt-4 p-4 bg-[#111] rounded-2xl border border-[#2a2a2a]">
              <input type="password" placeholder="Current Password" className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-500 transition-colors" />
              <input type="password" placeholder="New Password" className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-500 transition-colors" />
              <input type="password" placeholder="Confirm New Password" className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-500 transition-colors" />
            </div>
          )}

          <div className="flex gap-3 mt-6 pt-4 border-t border-[#1f1f1f]">
            <button onClick={() => { onClose(); setIsChangingPassword(false); }} className="flex-1 py-2.5 rounded-xl border border-[#2a2a2a] text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium tracking-wide">Cancel</button>
            <button className="flex-1 py-2.5 rounded-xl bg-white text-black hover:bg-gray-200 transition-colors text-sm font-medium tracking-wide shadow-lg">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
