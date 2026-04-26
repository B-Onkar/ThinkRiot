import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({
  isSidebarCollapsed,
  onToggleSidebar,
  chats,
  currentChatId,
  onSelectChat,
  onNewDebate,
  onOpenSearch,
  onOpenProfile,
  onPinChat,
  onRenameChat,
  onDeleteChat,
  autoPlayVoice,
  onToggleAutoPlay,
}) => {
  const navigate = useNavigate();
  const [activeChatMenu, setActiveChatMenu] = useState(null);
  const [renamingChatId, setRenamingChatId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const handleRenameStart = (chat) => {
    setRenamingChatId(chat.id);
    setRenameValue(chat.title);
    setActiveChatMenu(null);
  };

  const handleRenameConfirm = () => {
    if (renameValue.trim()) {
      onRenameChat(renamingChatId, renameValue.trim());
    }
    setRenamingChatId(null);
  };

  const handleRenameKeyDown = (e) => {
    if (e.key === 'Enter') handleRenameConfirm();
    if (e.key === 'Escape') setRenamingChatId(null);
  };

  // Separate pinned and unpinned
  const pinnedChats = chats.filter(c => c.pinned);
  const unpinnedChats = chats.filter(c => !c.pinned);

  return (
    <aside className={`sidebar bg-[#050505] text-gray-400 flex flex-col flex-shrink-0 h-full border-r border-[#1f1f1f] z-20 transition-all duration-300 ease-in-out relative ${isSidebarCollapsed ? 'w-20' : 'w-72'}`}>
      {/* Resize handle */}
      <div
        className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-white/5 transition-colors z-50"
        onDoubleClick={onToggleSidebar}
        title="Double-click to toggle sidebar"
      ></div>
      <div className="p-6 pb-2 flex flex-col h-full">
        {/* Logo */}
        <div className={`flex items-center mb-8 text-white font-medium text-lg tracking-tight h-8 ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            {/* <span className="material-symbols-outlined text-white fill-1 text-[24px] flex-shrink-0">psychology</span>
            {!isSidebarCollapsed && <span className="sidebar-logo-text whitespace-nowrap opacity-100 transition-opacity duration-300 tracking-wide font-bold">ThinkRiot</span>} */}
            {!isSidebarCollapsed && (
              <span 
                onClick={() => navigate('/')} 
                className="sidebar-logo-text whitespace-nowrap opacity-100 transition-opacity duration-300 tracking-wide font-bold cursor-pointer hover:text-white/80 transition-colors"
              >
                ThinkRiot
              </span>
            )}
            {isSidebarCollapsed && (
              <span 
                onClick={() => navigate('/')}
                className="material-symbols-outlined text-white text-[24px] cursor-pointer hover:text-white/80"
              >
                home
              </span>
            )}
          </div>
          {!isSidebarCollapsed && (
            <button className="cursor-pointer text-gray-500 hover:text-white transition-colors p-1 rounded-xl hover:bg-white/5" onClick={onToggleSidebar}>
              <span className="material-symbols-outlined text-[20px]">menu_open</span>
            </button>
          )}
        </div>

        {isSidebarCollapsed && (
          <button className="cursor-pointer text-gray-500 hover:text-white transition-colors p-1 rounded-xl hover:bg-white/5 mx-auto mb-8" onClick={onToggleSidebar}>
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
        )}

        {/* New Debate Button */}
        <button
          onClick={onNewDebate}
          className={`sidebar-full-btn w-full bg-white/5 hover:bg-white/10 text-white rounded-2xl flex items-center justify-center transition-all duration-300 font-medium border border-white/10 hover:border-white/20 group mb-4 shadow-[0_0_15px_rgba(255,255,255,0.03)] hover:shadow-[0_0_20px_rgba(255,255,255,0.08)] whitespace-nowrap overflow-hidden ${isSidebarCollapsed ? 'p-3' : 'py-3 gap-2'}`}
        >
          <span className="material-symbols-outlined group-hover:rotate-90 transition-transform text-[20px] flex-shrink-0">add</span>
          {!isSidebarCollapsed && <span className="tracking-wide">New Debate</span>}
        </button>

        {/* Search Button */}
        <button
          onClick={onOpenSearch}
          className={`w-full bg-transparent hover:bg-white/5 text-gray-400 hover:text-white rounded-2xl flex items-center transition-colors border border-[#1f1f1f] hover:border-gray-700 mb-6 ${isSidebarCollapsed ? 'justify-center p-2.5' : 'px-4 py-2.5 gap-3'}`}
        >
          <span className="material-symbols-outlined text-[18px]">search</span>
          {!isSidebarCollapsed && <span className="text-sm font-light tracking-wide flex-1 text-left">Search Debates</span>}
          {!isSidebarCollapsed && <span className="text-[10px] font-mono border border-gray-700 bg-[#111] px-1.5 py-0.5 rounded text-gray-500">Ctrl+K</span>}
        </button>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto -mx-4 px-4 space-y-1 py-2 scrollbar-hide" onClick={() => setActiveChatMenu(null)}>
          {/* Pinned */}
          {pinnedChats.length > 0 && (
            <>
              {!isSidebarCollapsed && <div className="sidebar-text px-2 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap">📌 Pinned</div>}
              {pinnedChats.map(chat => renderChatItem(chat, true))}
            </>
          )}

          {/* Regular */}
          {!isSidebarCollapsed && unpinnedChats.length > 0 && (
            <div className="sidebar-text px-2 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap mt-4">Recent</div>
          )}
          {unpinnedChats.map(chat => renderChatItem(chat, false))}
        </div>

        {/* Bottom */}
        <div className="mt-auto pt-4 border-t border-[#1f1f1f] space-y-4">
          {!isSidebarCollapsed && (
            <div className="voice-toggle-wrapper flex items-center justify-between group pt-2">
              <label className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider cursor-pointer">Auto-play AI Voice</label>
              <div className="relative inline-block w-8 mr-2 align-middle select-none transition duration-200 ease-in">
                <input
                  checked={autoPlayVoice}
                  onChange={onToggleAutoPlay}
                  className="toggle-checkbox absolute block w-4 h-4 rounded-full bg-white border-4 border-gray-700 appearance-none cursor-pointer peer checked:right-0 checked:border-white right-4"
                  id="voice-toggle"
                  name="voice-toggle"
                  type="checkbox"
                />
                <label className="toggle-label block overflow-hidden h-4 rounded-full bg-gray-800 cursor-pointer peer-checked:bg-white/20" htmlFor="voice-toggle"></label>
              </div>
            </div>
          )}

          <button
            className={`user-profile-wrapper flex items-center w-full hover:bg-white/5 transition-colors group mt-2 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-0 rounded-full aspect-square w-10 h-10 mx-auto' : 'rounded-2xl px-3 py-2.5 gap-3'}`}
            onClick={onOpenProfile}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-aqua/30 to-lavender/30 flex items-center justify-center text-xs font-bold text-white opacity-80 group-hover:opacity-100 ring-1 ring-gray-700 flex-shrink-0">
              {(() => { try { const u = JSON.parse(localStorage.getItem('user')); return u?.username?.charAt(0)?.toUpperCase() || '?'; } catch { return '?'; } })()}
            </div>
            {!isSidebarCollapsed && (
              <>
                <div className="flex-1 text-left overflow-hidden">
                  <div className="text-xs font-medium text-gray-300 group-hover:text-white truncate tracking-wide">
                    {(() => { try { const u = JSON.parse(localStorage.getItem('user')); return u?.username || 'User'; } catch { return 'User'; } })()}
                  </div>
                </div>
                <span className="material-symbols-outlined text-gray-600 group-hover:text-gray-400 text-[18px] group-hover:rotate-90 transition-transform duration-300">settings</span>
              </>
            )}
          </button>
          {/* Logout Button */}
          <button
            className={`user-profile-wrapper flex items-center w-full hover:bg-red-500/10 transition-colors group mt-2 sidebar-full-btn cursor-pointer ${isSidebarCollapsed ? 'justify-center p-0 rounded-full aspect-square w-10 h-10 mx-auto' : 'rounded-2xl border border-transparent hover:border-red-500/20 px-3 py-2.5 gap-3'}`}
            onClick={() => {
              localStorage.removeItem('user');
              navigate('/sign-in');
            }}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-500/30 to-rose-500/30 flex items-center justify-center text-xs font-bold text-white opacity-80 group-hover:opacity-100 ring-1 ring-red-500/30 flex-shrink-0 transition-colors">
              <span className="material-symbols-outlined text-sm group-hover:text-red-400">logout</span>
            </div>
            {!isSidebarCollapsed && (
              <>
                <div className="flex-1 text-left overflow-hidden">
                  <div className="text-xs font-medium text-red-400/70 group-hover:text-red-400 truncate tracking-wide transition-colors">
                    Logout
                  </div>
                </div>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );

  function renderChatItem(chat, isPinned) {
    const isActive = currentChatId === chat.id;
    return (
      <div key={chat.id} className={`relative group sidebar-item-container flex ${isSidebarCollapsed ? 'justify-center py-2' : ''}`}>
        <div
          onClick={(e) => { e.stopPropagation(); onSelectChat(chat.id); }}
          className={`w-full text-left ${isSidebarCollapsed ? 'rounded-full aspect-square justify-center p-0 w-10 h-10 mx-auto' : 'rounded-2xl px-3 py-2.5 gap-3'} hover:bg-white/5 flex items-center transition-colors sidebar-full-btn cursor-pointer ${
            isActive ? 'text-white border border-white/20 bg-white/5' : 'border border-transparent hover:border-gray-700 text-gray-400'
          }`}
        >
          <span className={`material-symbols-outlined text-[18px] sidebar-item-icon ${isSidebarCollapsed ? 'm-0' : ''} ${isActive ? 'text-white' : 'text-gray-600'}`}>
            {isPinned ? 'push_pin' : isActive ? 'chat_bubble' : 'chat_bubble_outline'}
          </span>
          {!isSidebarCollapsed && (
            <>
              {renamingChatId === chat.id ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={handleRenameConfirm}
                  onKeyDown={handleRenameKeyDown}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 bg-transparent border-b border-white/30 text-sm text-white focus:outline-none font-light tracking-wide"
                />
              ) : (
                <div className={`sidebar-text flex-1 truncate text-sm font-light tracking-wide ${isActive ? 'text-white' : 'group-hover:text-gray-200'}`}>
                  {chat.title}
                </div>
              )}
              <div className="sidebar-text flex items-center relative opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveChatMenu(activeChatMenu === chat.id ? null : chat.id); }}
                  className="p-1 text-gray-500 hover:text-white transition-colors flex items-center justify-center rounded-full hover:bg-white/10"
                >
                  <span className="material-symbols-outlined text-[16px]">more_vert</span>
                </button>
                {activeChatMenu === chat.id && (
                  <div className="absolute right-0 top-full mt-1 w-32 bg-[#111] border border-[#2a2a2a] rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                    <button
                      onClick={(e) => { e.stopPropagation(); onPinChat(chat.id); setActiveChatMenu(null); }}
                      className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                    >
                      {chat.pinned ? 'Unpin' : 'Pin'}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRenameStart(chat); }}
                      className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                    >
                      Rename
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); setActiveChatMenu(null); }}
                      className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }
};

export default Sidebar;