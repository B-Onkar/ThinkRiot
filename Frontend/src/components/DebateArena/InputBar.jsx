import React, { useRef, useEffect } from 'react';

const InputBar = ({
  inputValue,
  onInputChange,
  onSend,
  isListening,
  onToggleListening,
  isGenerating,
  onStopGenerating,
  disabled
}) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputValue]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent pt-20 pb-3 px-8 z-20">
      <div className="max-w-4xl mx-auto relative group">
        <div className="relative bg-[#0a0a0a] border border-[#1f1f1f] rounded-[2rem] shadow-2xl focus-within:border-gray-500 transition-colors flex flex-col">
          <textarea
            ref={textareaRef}
            className="w-full bg-transparent border-none rounded-t-[2rem] py-5 pl-6 pr-16 text-gray-200 placeholder-gray-600 focus:ring-0 resize-none max-h-[200px] min-h-[56px] scrollbar-hide text-sm font-light leading-relaxed tracking-wide font-[inherit] outline-none"
            placeholder={isListening ? "Listening... speak now" : "Present your argument here..."}
            rows={1}
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
          ></textarea>

          <div className="px-4 pb-4 pt-1 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                className={`p-2.5 rounded-full transition-all flex items-center gap-2 px-4 group/voice ${isListening ? 'text-red-400 bg-red-500/10 border border-red-500/20 listening-pulse-red' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                title={isListening ? "Voice Input Active" : "Start Voice Input"}
                onClick={onToggleListening}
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
                  onClick={onStopGenerating}
                >
                  <span className="material-symbols-outlined text-[18px]">stop</span>
                  <span className="text-xs font-medium tracking-wide">Stop</span>
                </button>
              )}
              <button
                className="p-2.5 bg-white hover:bg-gray-200 text-black rounded-full transition-colors shadow-lg flex items-center justify-center w-11 h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!inputValue.trim() && !isGenerating}
                onClick={onSend}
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
  );
};

export default InputBar;
