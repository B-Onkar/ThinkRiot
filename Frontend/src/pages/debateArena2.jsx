import React, { useState } from 'react';

export default function DebateArena2() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(true);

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
      
      {/* Profile Modal Overlay */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#050505]/60 backdrop-blur-sm flex items-center justify-center transition-all duration-300">
          <div className="absolute inset-0 cursor-default" onClick={toggleProfileModal}></div>
          <div className="bg-[#0a0a0a]/90 border border-[#1f1f1f] w-full max-w-md rounded-3xl p-8 relative shadow-2xl backdrop-blur-md z-10">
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
              <h3 className="text-xl font-semibold text-white flex items-center gap-2 group tracking-wide">
                Alex Doe 
                <button className="text-gray-600 hover:text-white transition-colors"><span className="material-symbols-outlined text-[16px]">edit</span></button>
              </h3>
              <p className="text-sm text-gray-500 flex items-center gap-2 mt-1 group">
                alex.doe@example.com
                <button className="text-gray-600 hover:text-white transition-colors"><span className="material-symbols-outlined text-[14px]">edit</span></button>
              </p>
            </div>
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#1f1f1f] text-center hover:border-white/30 transition-colors">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Debates</div>
                  <div className="text-xl text-white">42</div>
                </div>
                <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#1f1f1f] text-center hover:border-white/30 transition-colors">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Avg Score</div>
                  <div className="text-xl text-white">8.8</div>
                </div>
                <div className="bg-[#050505]/60 p-3 rounded-2xl border border-[#1f1f1f] text-center hover:border-white/30 transition-colors">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Win Streak</div>
                  <div className="text-xl text-white">5</div>
                </div>
              </div>
              <button className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-2xl border border-gray-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 tracking-wide">
                <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                Change Password
              </button>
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

          <button className={`sidebar-full-btn w-full bg-white/5 hover:bg-white/10 text-white rounded-2xl flex items-center transition-all duration-300 font-medium border border-white/10 hover:border-white/20 group mb-4 shadow-[0_0_15px_rgba(255,255,255,0.03)] hover:shadow-[0_0_20px_rgba(255,255,255,0.08)] whitespace-nowrap overflow-hidden ${isSidebarCollapsed ? 'justify-center p-3' : 'px-4 py-3 gap-2'}`}>
            <span className="material-symbols-outlined group-hover:rotate-90 transition-transform text-[20px] flex-shrink-0">add</span>
            {!isSidebarCollapsed && <span className="tracking-wide">New Debate</span>}
          </button>

          <div className="mb-4 relative h-10">
            <div className="relative group w-full h-full">
              <span className={`sidebar-search-icon material-symbols-outlined absolute text-gray-600 group-focus-within:text-white transition-colors text-[20px] pointer-events-none ${isSidebarCollapsed ? 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2' : 'left-0 top-2.5'}`}>search</span>
              {!isSidebarCollapsed && (
                <input className="sidebar-search-input w-full bg-transparent border-b border-[#1f1f1f] focus:border-white/50 border-t-0 border-l-0 border-r-0 rounded-none py-2 pl-8 pr-4 text-sm text-gray-300 placeholder-gray-600 focus:ring-0 transition-colors absolute inset-0 font-[inherit] outline-none" placeholder="Search..." type="text"/>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto -mx-4 px-4 space-y-1 py-2 scrollbar-hide">
            {!isSidebarCollapsed && <div className="sidebar-text px-2 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap">Today</div>}
            
            <div className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
              <div className={`w-full text-left rounded-2xl hover:bg-white/5 flex items-center transition-colors text-white border border-white/20 bg-white/5 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-2' : 'px-3 py-2.5 gap-3'}`}>
                <span className={`material-symbols-outlined text-[18px] text-white sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''}`}>chat_bubble</span>
                {!isSidebarCollapsed && (
                  <>
                    <div className="sidebar-text flex-1 truncate text-sm font-light tracking-wide">Universal Basic Income</div>
                    <div className="sidebar-text flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1 text-gray-500 hover:text-white transition-colors flex items-center justify-center" title="Rename"><span className="material-symbols-outlined text-[16px]">edit</span></button>
                      <button className="p-1 text-gray-500 hover:text-white transition-colors flex items-center justify-center" title="Delete"><span className="material-symbols-outlined text-[16px]">delete</span></button>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
              <div className={`w-full text-left rounded-2xl hover:bg-white/5 flex items-center transition-colors border border-transparent hover:border-gray-700 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-2' : 'px-3 py-2.5 gap-3'}`}>
                <span className={`material-symbols-outlined text-[18px] text-gray-600 sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''}`}>chat_bubble_outline</span>
                {!isSidebarCollapsed && <div className="sidebar-text flex-1 truncate text-sm font-light text-gray-400 group-hover:text-gray-200 tracking-wide">Space Exploration Cost</div>}
              </div>
            </div>

            {!isSidebarCollapsed && <div className="sidebar-text px-2 py-2 mt-6 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap">Yesterday</div>}
            
            <div className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
              <div className={`w-full text-left rounded-2xl hover:bg-white/5 flex items-center transition-colors border border-transparent hover:border-gray-700 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-2' : 'px-3 py-2.5 gap-3'}`}>
                <span className={`material-symbols-outlined text-[18px] text-gray-600 sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''}`}>chat_bubble_outline</span>
                {!isSidebarCollapsed && <div className="sidebar-text flex-1 truncate text-sm font-light text-gray-400 group-hover:text-gray-200 tracking-wide">AI Ethics Regulation</div>}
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
              className={`user-profile-wrapper flex items-center w-full hover:bg-white/5 rounded-2xl transition-colors group mt-2 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-2' : 'gap-3 p-2 -ml-2'}`}
              onClick={toggleProfileModal}
            >
              <img alt="User" className="w-7 h-7 rounded-full opacity-80 group-hover:opacity-100 ring-1 ring-gray-700 flex-shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxiSN0JBYbo2hDD2m7Xjk321NomuDmWPgUAnXc-uydJFtC9F5CUPga-zXgtFJRHcJ6PXnZgthuVDQTkY0R3Tg18OCbdvNZ_7ipxQZFxI8WpB5lBwPNM-SV-DPPQOY7oc2_PdOIa08mBXIklLp-ZooKoqi5szh8c8drACyZD3Cx8D0Ip2hNVzMCEfAl63g4slrbAyrm1KFi2haYN0fLqW5dTPyKLBImHPxeBqZezOa32jDIwaHtMhLOEAZGxNTO3pvoavj4jv4G4ps"/>
              {!isSidebarCollapsed && (
                <>
                  <div className="flex-1 text-left overflow-hidden">
                    <div className="text-xs font-medium text-gray-300 group-hover:text-white truncate tracking-wide">Alex Doe</div>
                  </div>
                  <span className="material-symbols-outlined text-gray-600 group-hover:text-gray-400 text-[18px]">settings</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative bg-[#050505] transition-all duration-300">
        <header className="h-16 border-b border-[#1f1f1f] flex items-center justify-center px-8 bg-[#050505]/80 backdrop-blur-md z-10 sticky top-0">
          <h2 className="font-light text-lg text-white tracking-wide">Universal Basic Income</h2>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-48 scroll-smooth scrollbar-hide" id="chat-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex w-full ${msg.role === 'human' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-6 max-w-[85%] group p-6 rounded-3xl border transition-all ${msg.role === 'human' ? 'bg-[#111] border-[#2a2a2a] shadow-sm flex-row-reverse' : 'bg-transparent border-[#1f1f1f]'}`}>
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

                  {!msg.isGenerating && (
                    <div className={`flex items-center gap-3 mt-4 opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'human' ? 'justify-end' : 'justify-start'}`}>
                      {msg.role === 'ai' && (
                        <>
                          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors border border-white/5" title="Play Voice">
                            <span className="material-symbols-outlined text-[16px] fill-1">play_arrow</span>
                            <span className="text-[10px] tracking-wider">01:12</span>
                          </button>
                          <div className="flex items-center gap-1">
                            <button className="text-[10px] tracking-wider text-gray-500 hover:text-gray-300 px-1">1x</button>
                          </div>
                          <div className="h-3 w-[1px] bg-gray-800 mx-1"></div>
                          <button className="p-1.5 rounded-full hover:bg-white/5 text-gray-500 hover:text-white transition-colors" title="Regenerate"><span className="material-symbols-outlined text-[16px]">refresh</span></button>
                        </>
                      )}
                      {msg.role === 'human' && (
                         <button className="p-1.5 rounded-full hover:bg-white/5 text-gray-500 hover:text-white transition-colors" title="Edit"><span className="material-symbols-outlined text-[16px]">edit</span></button>
                      )}
                      <button className="p-1.5 rounded-full hover:bg-white/5 text-gray-500 hover:text-white transition-colors" title="Copy"><span className="material-symbols-outlined text-[16px]">content_copy</span></button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent pt-20 pb-8 px-8 z-20">
          <div className="max-w-4xl mx-auto relative group">
            <div className="absolute -top-10 left-0 text-[10px] text-gray-500 tracking-wider opacity-0 group-focus-within:opacity-100 transition-opacity flex items-center gap-1">
              <span className="px-1.5 py-0.5 rounded-md border border-gray-700 bg-gray-800 text-gray-300">Shift</span> + <span className="px-1.5 py-0.5 rounded-md border border-gray-700 bg-gray-800 text-gray-300">Enter</span> for new line
            </div>
            
            <div className="relative bg-[#0a0a0a] border border-[#1f1f1f] rounded-[2rem] shadow-2xl focus-within:border-gray-500 transition-colors flex flex-col">
              <textarea 
                className="w-full bg-transparent border-none rounded-t-[2rem] py-5 pl-6 pr-16 text-gray-200 placeholder-gray-600 focus:ring-0 resize-none max-h-60 min-h-[96px] scrollbar-hide text-sm font-light leading-relaxed tracking-wide font-[inherit] outline-none" 
                placeholder="Present your argument here..." 
                rows={3}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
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
            
            <div className="text-center mt-4 text-[10px] text-gray-600 flex justify-center gap-4 tracking-wide">
              <span>ThinkRiot AI may produce inaccurate information.</span>
              <button className="hover:text-gray-400 transition-colors underline decoration-gray-700">View Rules</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
