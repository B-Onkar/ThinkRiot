import React from 'react';

const Header = ({ topic, sessionDuration, canEndDebate, onEndDebate }) => {
  return (
    <header className="h-16 border-b border-[#1f1f1f] flex items-center justify-between px-8 bg-[#050505]/80 backdrop-blur-md z-10 sticky top-0">
      <div className="flex items-center gap-4">
        <h2 className="font-light text-lg text-white tracking-wide">{topic || 'New Debate'}</h2>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#111] border border-[#2a2a2a]">
          <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
          <span className="text-[10px] text-gray-400 tracking-wider font-mono">{sessionDuration}</span>
        </div>
      </div>
      <button
        onClick={onEndDebate}
        disabled={!canEndDebate}
        className={`px-4 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-colors ${
          canEndDebate
            ? 'border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer'
            : 'border-gray-700 text-gray-600 cursor-not-allowed opacity-50'
        }`}
      >
        End Debate
      </button>
    </header>
  );
};

export default Header;
