import React, { useState, useEffect, useRef } from 'react';

const SearchModal = ({ isOpen, onClose, chats, onSelectChat }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    setQuery('');
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = chats.filter(chat =>
    chat.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/60 backdrop-blur-sm flex items-start justify-center pt-[15vh] transition-all duration-300">
      <div className="absolute inset-0 cursor-default" onClick={onClose}></div>
      <div className="bg-[#0a0a0a]/90 border border-[#1f1f1f] w-full max-w-2xl rounded-3xl overflow-hidden relative shadow-2xl backdrop-blur-md z-10 flex flex-col max-h-[70vh]">
        <div className="p-4 border-b border-[#1f1f1f] flex items-center gap-3">
          <span className="material-symbols-outlined text-gray-500 text-[24px]">search</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search debates... (Ctrl+K)"
            className="w-full bg-transparent border-none text-white text-lg focus:outline-none focus:ring-0 placeholder-gray-600 font-light tracking-wide"
          />
          <button className="text-gray-500 hover:text-white transition-colors px-2 py-1 rounded-lg text-xs border border-gray-700 bg-[#111]" onClick={onClose}>ESC</button>
        </div>
        <div className="overflow-y-auto p-2 flex-1 scrollbar-hide">
          {filtered.length === 0 && query && (
            <div className="px-4 py-8 text-center text-gray-500 text-sm">No debates found</div>
          )}
          {filtered.length > 0 && (
            <div className="px-4 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest">
              {query ? 'Results' : 'All Debates'}
            </div>
          )}
          {filtered.map(chat => (
            <button
              key={chat.id}
              onClick={() => { onSelectChat(chat.id); onClose(); }}
              className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-2xl flex items-center gap-3 transition-colors group"
            >
              <span className="material-symbols-outlined text-gray-500 group-hover:text-white text-[18px]">
                {chat.pinned ? 'push_pin' : 'chat_bubble_outline'}
              </span>
              <span className="text-gray-300 group-hover:text-white text-sm tracking-wide flex-1 truncate">{chat.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
