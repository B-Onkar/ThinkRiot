import React from 'react';

const Header = ({ topic, sessionDuration, canEndDebate, onEndDebate, onLeaveDebate, isScoring, warningCount }) => {
  return (
    <header className="h-16 border-b border-[#1f1f1f] flex items-center justify-between px-8 bg-[#050505]/80 backdrop-blur-md z-10 sticky top-0">
      <div className="flex items-center gap-4">
        <h2 className="font-light text-lg text-white tracking-wide">{topic || 'New Debate'}</h2>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#111] border border-[#2a2a2a]">
          <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
          <span className="text-[10px] text-gray-400 tracking-wider font-mono">{sessionDuration}</span>
        </div>
        {warningCount > 0 && (
          <div className="flex items-center gap-1.5 ml-4 px-3 py-1 rounded-full bg-red-500/5 border border-red-500/20">
            <span className="text-[10px] text-red-400/80 font-bold tracking-widest uppercase">Strikes</span>
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${i < warningCount ? 'bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse' : 'bg-white/10'}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex gap-3">
        <button
          onClick={onLeaveDebate}
          className="px-4 py-1.5 rounded-full border border-gray-700 text-gray-400 hover:bg-white/10 hover:text-white text-xs font-medium tracking-wide transition-colors"
        >
          Leave
        </button>
        <button
          onClick={onEndDebate}
          disabled={!canEndDebate || isScoring}
          className={`px-4 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-colors ${
            isScoring
              ? 'border-yellow-500/30 text-yellow-400 cursor-wait'
              : canEndDebate
                ? 'border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer'
                : 'border-gray-700 text-gray-600 cursor-not-allowed opacity-50'
          }`}
        >
          {isScoring ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              Scoring...
            </span>
          ) : 'End Debate'}
        </button>
      </div>
    </header>
  );
};

export default Header;