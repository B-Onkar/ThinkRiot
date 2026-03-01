import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [activeChatMenu, setActiveChatMenu] = useState(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [sessionDuration, setSessionDuration] = useState('00:00');
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(true);
  const textareaRef = useRef(null);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - startTime) / 1000);
      const m = Math.floor(diff / 60).toString().padStart(2, '0');
      const s = (diff % 60).toString().padStart(2, '0');
      setSessionDuration(`${m}:${s}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        // New debate logic here
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsSidebarCollapsed(prev => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setIsProfileModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = () => setActiveChatMenu(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleInput = (e) => {
    setInputValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  const messages = [
    {
      id: '1',
      role: 'human',
      content: 'Universal Basic Income (UBI) is a necessary evolution of our social safety net in the face of increasing automation. By providing a guaranteed income floor, we empower individuals to pursue education, creative endeavors, and entrepreneurship without the fear of destitution. It simplifies the bureaucracy of welfare and directly addresses income inequality.',
      timestamp: '10:42 AM'
    },
    {
      id: '2',
      role: 'ai',
      model: 'GPT-4o',
      content: 'While UBI addresses safety nets, it risks inflating prices (inflation) as demand rises without a corresponding increase in supply. Furthermore, funding such a massive program would require exorbitant tax increases that could stifle the very entrepreneurship you mention. A targeted approach, like Negative Income Tax, might offer the benefits without the massive fiscal inefficiency of paying those who do not need it.',
      rebuttal: 'Inflationary risk & Funding inefficiency',
      timestamp: '10:43 AM'
    },
    {
      id: '3',
      role: 'human',
      content: 'Inflation concerns are overstated if funded by redistributing existing inefficient welfare spending and closing tax loopholes rather than printing money. Additionally, the administrative savings from dismantling the current patchwork of means-tested programs would be massive.',
      timestamp: '10:45 AM'
    },
    {
      id: '4',
      role: 'ai',
      model: 'GPT-4o',
      content: "That's a valid point on administrative savings, but the magnitude of UBI funding...",
      timestamp: 'Thinking...',
      isGenerating: true
    }
  ];

  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);
  const toggleProfileModal = () => setIsProfileModalOpen(!isProfileModalOpen);

  return (
    <div className="h-screen flex overflow-hidden antialiased selection:bg-white/20 selection:text-white relative bg-[#050505] text-[#e5e5e5] font-sans">
      
      {/* Search Modal Overlay */}
      {isSearchModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#050505]/60 backdrop-blur-sm flex items-start justify-center pt-[15vh] transition-all duration-300">
          <div className="absolute inset-0 cursor-default" onClick={() => setIsSearchModalOpen(false)}></div>
          <div className="bg-[#0a0a0a]/90 border border-[#1f1f1f] w-full max-w-2xl rounded-3xl overflow-hidden relative shadow-2xl backdrop-blur-md z-10 flex flex-col max-h-[70vh]">
            <div className="p-4 border-b border-[#1f1f1f] flex items-center gap-3">
              <span className="material-symbols-outlined text-gray-500 text-[24px]">search</span>
              <input 
                autoFocus
                type="text" 
                placeholder="Search debates... (Ctrl+K)" 
                className="w-full bg-transparent border-none text-white text-lg focus:outline-none focus:ring-0 placeholder-gray-600 font-light tracking-wide"
              />
              <button className="text-gray-500 hover:text-white transition-colors px-2 py-1 rounded-lg text-xs border border-gray-700 bg-[#111]" onClick={() => setIsSearchModalOpen(false)}>ESC</button>
            </div>
            <div className="overflow-y-auto p-2 flex-1 scrollbar-hide">
              <div className="px-4 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest">Recent</div>
              <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-2xl flex items-center gap-3 transition-colors group">
                <span className="material-symbols-outlined text-gray-500 group-hover:text-white text-[18px]">chat_bubble_outline</span>
                <span className="text-gray-300 group-hover:text-white text-sm tracking-wide">Universal Basic Income</span>
              </button>
              <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-2xl flex items-center gap-3 transition-colors group">
                <span className="material-symbols-outlined text-gray-500 group-hover:text-white text-[18px]">chat_bubble_outline</span>
                <span className="text-gray-300 group-hover:text-white text-sm tracking-wide">Space Exploration Cost</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal Overlay */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#050505]/60 backdrop-blur-sm flex items-center justify-center transition-all duration-300">
          <div className="absolute inset-0 cursor-default" onClick={toggleProfileModal}></div>
          <div className="bg-[#0a0a0a]/90 border border-[#1f1f1f] w-full max-w-md rounded-3xl p-8 relative shadow-2xl backdrop-blur-md z-10 max-h-[90vh] overflow-y-auto scrollbar-hide">
            <button 
              className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer transition-colors"
              onClick={toggleProfileModal}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full p-1 border-2 border-white/20 mb-4 relative group cursor-pointer">
                <img alt="User Profile" className="w-full h-full rounded-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxiSN0JBYbo2hDD2m7Xjk321NomuDmWPgUAnXc-uydJFtC9F5CUPga-zXgtFJRHcJ6PXnZgthuVDQTkY0R3Tg18OCbdvNZ_7ipxQZFxI8WpB5lBwPNM-SV-DPPQOY7oc2_PdOIa08mBXIklLp-ZooKoqi5szh8c8drACyZD3Cx8D0Ip2hNVzMCEfAl63g4slrbAyrm1KFi2haYN0fLqW5dTPyKLBImHPxeBqZezOa32jDIwaHtMhLOEAZGxNTO3pvoavj4jv4G4ps"/>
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
                <button onClick={() => { setIsProfileModalOpen(false); setIsChangingPassword(false); }} className="flex-1 py-2.5 rounded-xl border border-[#2a2a2a] text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium tracking-wide">Cancel</button>
                <button className="flex-1 py-2.5 rounded-xl bg-white text-black hover:bg-gray-200 transition-colors text-sm font-medium tracking-wide shadow-lg">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar bg-[#050505] text-gray-400 flex flex-col flex-shrink-0 h-full border-r border-[#1f1f1f] z-20 transition-all duration-300 ease-in-out relative ${isSidebarCollapsed ? 'w-20' : 'w-72'}`}>
        {/* Double-click resize handle */}
        <div 
          className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-white/5 transition-colors z-50" 
          onDoubleClick={toggleSidebar} 
          title="Double-click to toggle sidebar"
        ></div>
        <div className="p-6 pb-2 flex flex-col h-full">
          <div className={`flex items-center mb-8 text-white font-medium text-lg tracking-tight h-8 ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="material-symbols-outlined text-white fill-1 text-[24px] flex-shrink-0">psychology</span>
              {!isSidebarCollapsed && <span className="sidebar-logo-text whitespace-nowrap opacity-100 transition-opacity duration-300 tracking-wide font-bold">ThinkRiot</span>}
            </div>
            {!isSidebarCollapsed && (
              <button className="cursor-pointer text-gray-500 hover:text-white transition-colors p-1 rounded-xl hover:bg-white/5" onClick={toggleSidebar}>
                <span className="material-symbols-outlined text-[20px]">menu_open</span>
              </button>
            )}
          </div>
          
          {isSidebarCollapsed && (
             <button className="cursor-pointer text-gray-500 hover:text-white transition-colors p-1 rounded-xl hover:bg-white/5 mx-auto mb-8" onClick={toggleSidebar}>
                <span className="material-symbols-outlined text-[20px]">menu</span>
             </button>
          )}

          <button className={`sidebar-full-btn w-full bg-white/5 hover:bg-white/10 text-white rounded-2xl flex items-center justify-center transition-all duration-300 font-medium border border-white/10 hover:border-white/20 group mb-4 shadow-[0_0_15px_rgba(255,255,255,0.03)] hover:shadow-[0_0_20px_rgba(255,255,255,0.08)] whitespace-nowrap overflow-hidden ${isSidebarCollapsed ? 'p-3' : 'py-3 gap-2'}`}>
            <span className="material-symbols-outlined group-hover:rotate-90 transition-transform text-[20px] flex-shrink-0">add</span>
            {!isSidebarCollapsed && <span className="tracking-wide">New Debate</span>}
          </button>

          <button 
            onClick={() => setIsSearchModalOpen(true)}
            className={`w-full bg-transparent hover:bg-white/5 text-gray-400 hover:text-white rounded-2xl flex items-center transition-colors border border-[#1f1f1f] hover:border-gray-700 mb-6 ${isSidebarCollapsed ? 'justify-center p-2.5' : 'px-4 py-2.5 gap-3'}`}
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            {!isSidebarCollapsed && <span className="text-sm font-light tracking-wide flex-1 text-left">Search Debates</span>}
            {!isSidebarCollapsed && <span className="text-[10px] font-mono border border-gray-700 bg-[#111] px-1.5 py-0.5 rounded text-gray-500">Ctrl+K</span>}
          </button>

          <div className="flex-1 overflow-y-auto -mx-4 px-4 space-y-1 py-2 scrollbar-hide">
            {!isSidebarCollapsed && <div className="sidebar-text px-2 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap">Today</div>}
            
            <div className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
              <div className={`w-full text-left ${isSidebarCollapsed ? 'rounded-full aspect-square justify-center p-0 w-10 h-10 mx-auto' : 'rounded-2xl px-3 py-2.5 gap-3'} hover:bg-white/5 flex items-center transition-colors text-white border border-white/20 bg-white/5 sidebar-full-btn cursor-pointer`}>
                <span className={`material-symbols-outlined text-[18px] text-white sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''}`}>chat_bubble</span>
                {!isSidebarCollapsed && (
                  <>
                    <div className="sidebar-text flex-1 truncate text-sm font-light tracking-wide">Universal Basic Income</div>
                    <div className="sidebar-text flex items-center relative" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => setActiveChatMenu(activeChatMenu === 'chat1' ? null : 'chat1')} 
                        className="p-1 text-gray-500 hover:text-white transition-colors flex items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <span className="material-symbols-outlined text-[16px]">more_vert</span>
                      </button>
                      {activeChatMenu === 'chat1' && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-[#111] border border-[#2a2a2a] rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors">Pin</button>
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors">Rename</button>
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors">Delete</button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
              <div className={`w-full text-left ${isSidebarCollapsed ? 'rounded-full aspect-square justify-center p-0 w-10 h-10 mx-auto' : 'rounded-2xl px-3 py-2.5 gap-3'} hover:bg-white/5 flex items-center transition-colors border border-transparent hover:border-gray-700 sidebar-full-btn cursor-pointer`}>
                <span className={`material-symbols-outlined text-[18px] text-gray-600 sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''}`}>chat_bubble_outline</span>
                {!isSidebarCollapsed && (
                  <>
                    <div className="sidebar-text flex-1 truncate text-sm font-light text-gray-400 group-hover:text-gray-200 tracking-wide">Space Exploration Cost</div>
                    <div className="sidebar-text flex items-center relative opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => setActiveChatMenu(activeChatMenu === 'chat2' ? null : 'chat2')} 
                        className="p-1 text-gray-500 hover:text-white transition-colors flex items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <span className="material-symbols-outlined text-[16px]">more_vert</span>
                      </button>
                      {activeChatMenu === 'chat2' && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-[#111] border border-[#2a2a2a] rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors">Pin</button>
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors">Rename</button>
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors">Delete</button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {!isSidebarCollapsed && <div className="sidebar-text px-2 py-2 mt-6 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap">Yesterday</div>}
            
            <div className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
              <div className={`w-full text-left ${isSidebarCollapsed ? 'rounded-full aspect-square justify-center p-0 w-10 h-10 mx-auto' : 'rounded-2xl px-3 py-2.5 gap-3'} hover:bg-white/5 flex items-center transition-colors border border-transparent hover:border-gray-700 sidebar-full-btn cursor-pointer`}>
                <span className={`material-symbols-outlined text-[18px] text-gray-600 sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''}`}>chat_bubble_outline</span>
                {!isSidebarCollapsed && (
                  <>
                    <div className="sidebar-text flex-1 truncate text-sm font-light text-gray-400 group-hover:text-gray-200 tracking-wide">AI Ethics Regulation</div>
                    <div className="sidebar-text flex items-center relative opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => setActiveChatMenu(activeChatMenu === 'chat3' ? null : 'chat3')} 
                        className="p-1 text-gray-500 hover:text-white transition-colors flex items-center justify-center rounded-full hover:bg-white/10"
                      >
                        <span className="material-symbols-outlined text-[16px]">more_vert</span>
                      </button>
                      {activeChatMenu === 'chat3' && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-[#111] border border-[#2a2a2a] rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors">Pin</button>
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors">Rename</button>
                          <button onClick={(e) => { e.stopPropagation(); setActiveChatMenu(null); }} className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors">Delete</button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-auto pt-4 border-t border-[#1f1f1f] space-y-4">
            {!isSidebarCollapsed && (
              <div className="voice-toggle-wrapper flex items-center justify-between group pt-2">
                <label className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider cursor-pointer">Auto-play AI Voice</label>
                <div className="relative inline-block w-8 mr-2 align-middle select-none transition duration-200 ease-in">
                  <input defaultChecked className="toggle-checkbox absolute block w-4 h-4 rounded-full bg-white border-4 border-gray-700 appearance-none cursor-pointer peer checked:right-0 checked:border-white right-4" id="voice-toggle" name="voice-toggle" type="checkbox"/>
                  <label className="toggle-label block overflow-hidden h-4 rounded-full bg-gray-800 cursor-pointer peer-checked:bg-white/20" htmlFor="voice-toggle"></label>
                </div>
              </div>
            )}

            <button 
              className={`user-profile-wrapper flex items-center w-full hover:bg-white/5 transition-colors group mt-2 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-0 rounded-full aspect-square w-10 h-10 mx-auto' : 'rounded-2xl px-3 py-2.5 gap-3'}`}
              onClick={toggleProfileModal}
            >
              <img alt="User" className="w-7 h-7 rounded-full opacity-80 group-hover:opacity-100 ring-1 ring-gray-700 flex-shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxiSN0JBYbo2hDD2m7Xjk321NomuDmWPgUAnXc-uydJFtC9F5CUPga-zXgtFJRHcJ6PXnZgthuVDQTkY0R3Tg18OCbdvNZ_7ipxQZFxI8WpB5lBwPNM-SV-DPPQOY7oc2_PdOIa08mBXIklLp-ZooKoqi5szh8c8drACyZD3Cx8D0Ip2hNVzMCEfAl63g4slrbAyrm1KFi2haYN0fLqW5dTPyKLBImHPxeBqZezOa32jDIwaHtMhLOEAZGxNTO3pvoavj4jv4G4ps"/>
              {!isSidebarCollapsed && (
                <>
                  <div className="flex-1 text-left overflow-hidden">
                    <div className="text-xs font-medium text-gray-300 group-hover:text-white truncate tracking-wide">Alex Doe</div>
                  </div>
                  <span className="material-symbols-outlined text-gray-600 group-hover:text-gray-400 text-[18px] group-hover:rotate-90 transition-transform duration-300">settings</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative bg-[#050505] transition-all duration-300">
        <header className="h-16 border-b border-[#1f1f1f] flex items-center justify-between px-8 bg-[#050505]/80 backdrop-blur-md z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <h2 className="font-light text-lg text-white tracking-wide">Universal Basic Income</h2>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#111] border border-[#2a2a2a]">
              <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
              <span className="text-[10px] text-gray-400 tracking-wider font-mono">{sessionDuration}</span>
            </div>
          </div>
          <button className="px-4 py-1.5 rounded-full border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-xs font-medium tracking-wide">
            End Debate
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-48 scroll-smooth scrollbar-hide" id="chat-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col w-full group ${msg.role === 'human' ? 'items-end' : 'items-start'}`}>
              <div className={`flex gap-6 max-w-[85%] p-6 rounded-3xl border transition-all ${msg.role === 'human' ? 'bg-[#111] border-[#2a2a2a] shadow-sm flex-row-reverse' : 'bg-transparent border-[#1f1f1f]'}`}>
                <div className="flex-shrink-0 mt-1">
                  {msg.role === 'human' ? (
                    <img className="w-8 h-8 rounded-full border border-gray-700 opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxeRISivS3hBrcwDkPwIxLP5kro0X3E9qhNhf8wIN67CyFlauoaV6xW0v9i_HkWBmDWnny0_cTB5phBkMdETTJH9_QH6VFiZLTUeHHCio106itA-G6EiWMw01odJfvfRFosjH3Um6TmCJq-ZGJN135JobP-gkxIm257dK_Wy_yaTptT_C_wC2XhbarVxqOCh-Rzc_-8PF_DpVDVmfItdy1pLOHsKVbBzvYnaOPL5ITdQ5s-fS50Um-AgQlcn9_6D8SMIK17q6vTw0" alt="Human" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#111] border border-gray-700 flex items-center justify-center text-gray-400 relative">
                      <span className="material-symbols-outlined text-[16px] fill-1 text-white relative z-10">smart_toy</span>
                      {msg.isGenerating && <div className="absolute inset-0 bg-white/10 rounded-full animate-pulse"></div>}
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className={`flex items-center gap-3 mb-3 ${msg.role === 'human' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'human' ? (
                      <>
                        <span className="text-[10px] tracking-wider text-gray-600">{msg.timestamp}</span>
                        <span className="text-xs font-medium uppercase tracking-wide text-white">Human Argument</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xs font-medium uppercase tracking-wide flex items-center gap-2 text-gray-300">
                          AI Counterargument
                          {msg.model && (
                            <span className="bg-white/10 text-gray-300 text-[9px] px-2 py-0.5 rounded-full border border-white/20 tracking-wider">
                              {msg.model}
                            </span>
                          )}
                        </span>
                        <span className={`text-[10px] tracking-wider ${msg.isGenerating ? 'text-gray-500 animate-pulse' : 'text-gray-600'}`}>
                          {msg.timestamp}
                        </span>
                      </>
                    )}
                  </div>
                  
                  <div className={`text-gray-300 leading-relaxed font-light text-[15px] tracking-wide ${msg.isGenerating ? 'w-fit pt-2' : ''}`}>
                    {msg.isGenerating ? (
                      <>
                        <div className="flex items-end gap-1 mb-3 h-6">
                          <div className="w-1 waveform-bar" style={{ animationDelay: '0s' }}></div>
                          <div className="w-1 waveform-bar" style={{ animationDelay: '0.1s', height: '12px' }}></div>
                          <div className="w-1 waveform-bar" style={{ animationDelay: '0.2s', height: '8px' }}></div>
                          <div className="w-1 waveform-bar" style={{ animationDelay: '0.3s' }}></div>
                          <div className="w-1 waveform-bar" style={{ animationDelay: '0.4s', height: '14px' }}></div>
                          <div className="w-1 waveform-bar" style={{ animationDelay: '0.5s' }}></div>
                          <span className="text-[10px] text-gray-400 tracking-wider ml-2 self-center">Live Speaking...</span>
                        </div>
                        <p className="text-gray-400 text-sm font-light tracking-wide">{msg.content}</p>
                      </>
                    ) : (
                      <>
                        <p className={msg.rebuttal ? 'mb-4' : ''}>{msg.content}</p>
                        {msg.rebuttal && (
                          <div className="text-xs text-gray-400 border-t border-white/10 pt-3 mt-3 inline-block">
                            <span className="text-gray-500 mr-1">&gt;</span> Rebuttal: {msg.rebuttal}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {!msg.isGenerating && (
                <div className={`flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'human' ? 'mr-3' : 'ml-3'}`}>
                  {msg.role === 'ai' && (
                    <>
                      <button className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors border border-white/5" title="Play Voice">
                        <span className="material-symbols-outlined text-[12px] fill-1">play_arrow</span>
                        <span className="text-[9px] tracking-wider">01:12</span>
                      </button>
                      <div className="flex items-center gap-1">
                        <button className="text-[9px] tracking-wider text-gray-500 hover:text-gray-300 px-1">1x</button>
                      </div>
                      <div className="h-3 w-[1px] bg-gray-800 mx-1"></div>
                      <button className="text-gray-500 hover:text-white transition-colors" title="Regenerate"><span className="material-symbols-outlined text-[12px]">refresh</span></button>
                    </>
                  )}
                  {msg.role === 'human' && (
                     <button className="text-gray-500 hover:text-white transition-colors" title="Edit"><span className="material-symbols-outlined text-[12px]">edit</span></button>
                  )}
                  <button className="text-gray-500 hover:text-white transition-colors" title="Copy"><span className="material-symbols-outlined text-[12px]">content_copy</span></button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent pt-20 pb-3 px-8 z-20">
          <div className="max-w-4xl mx-auto relative group">
            <div className="relative bg-[#0a0a0a] border border-[#1f1f1f] rounded-[2rem] shadow-2xl focus-within:border-gray-500 transition-colors flex flex-col">
              <textarea 
                ref={textareaRef}
                className="w-full bg-transparent border-none rounded-t-[2rem] py-5 pl-6 pr-16 text-gray-200 placeholder-gray-600 focus:ring-0 resize-none max-h-[200px] min-h-[56px] scrollbar-hide text-sm font-light leading-relaxed tracking-wide font-[inherit] outline-none" 
                placeholder="Present your argument here..." 
                rows={1}
                value={inputValue}
                onChange={handleInput}
              ></textarea>
              
              <div className="px-4 pb-4 pt-1 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button 
                    className={`p-2.5 rounded-full transition-all flex items-center gap-2 px-4 group/voice ${isListening ? 'text-red-400 bg-red-500/10 border border-red-500/20 listening-pulse-red' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                    title={isListening ? "Voice Input Active" : "Start Voice Input"}
                    onClick={() => setIsListening(!isListening)}
                  >
                    <span className="material-symbols-outlined text-[20px] fill-1">mic</span>
                    {isListening && <span className="text-[10px] font-bold uppercase tracking-wider hidden group-hover/voice:inline-block">Listening</span>}
                  </button>
                </div>
                
                <div className="flex items-center gap-2">
                  {isGenerating && (
                    <button 
                      className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-full border border-red-500/20 transition-colors" 
                      title="Stop Generation"
                      onClick={() => setIsGenerating(false)}
                    >
                      <span className="material-symbols-outlined text-[18px]">stop</span>
                      <span className="text-xs font-medium tracking-wide">Stop</span>
                    </button>
                  )}
                  <button 
                    className="p-2.5 bg-white hover:bg-gray-200 text-black rounded-full transition-colors shadow-lg flex items-center justify-center w-11 h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!inputValue.trim() && !isGenerating}
                  >
                    <span className="material-symbols-outlined text-[20px]">arrow_upward</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="text-center mt-3 text-[10px] text-gray-600 flex justify-center gap-4 tracking-wide">
              <span>ThinkRiot AI may produce inaccurate information.</span>
              <button className="hover:text-gray-400 transition-colors underline decoration-gray-700">View Rules</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
