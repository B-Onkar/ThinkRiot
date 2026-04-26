import ReactMarkdown from 'react-markdown';

const MessageBubble = ({ msg, onEdit, onCopy, onPlay, onRegenerate, isSpeakingId, currentPlayingId }) => {
  const isPlaying = currentPlayingId === msg.id;
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();

  return (
    <div className={`flex flex-col w-full group ${msg.role === 'human' ? 'items-end' : 'items-start'}`}>
      <div className={`flex gap-6 max-w-[85%] p-6 rounded-3xl border transition-all ${
        msg.role === 'human' ? 'bg-[#111] border-[#2a2a2a] shadow-sm flex-row-reverse' : 
        msg.isError ? 'bg-red-500/10 border-red-500/20' : 'bg-transparent border-[#1f1f1f]'
      }`}>
        <div className="flex-shrink-0 mt-1">
          {msg.role === 'human' ? (
            <div className="w-8 h-8 rounded-full bg-[#111] border border-gray-700 flex items-center justify-center text-gray-400">
              <span className="material-symbols-outlined text-[16px] fill-1 text-white">person</span>
            </div>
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
                {/* <span className="text-xs font-medium uppercase tracking-wide text-white">Human Argument</span> */}
                <span className="text-xs font-medium uppercase tracking-wide text-white">{user?.username || 'You'}</span>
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
            {msg.isGenerating && !msg.content ? (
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
                <p className="text-gray-400 text-sm font-light tracking-wide">Thinking...</p>
              </>
            ) : (
              <div className="prose prose-invert max-w-none text-gray-300">
                {msg.role === 'ai' ? (
                  <ReactMarkdown
                    components={{
                      p: ({node, ...props}) => <p className={`${msg.rebuttal ? 'mb-4' : ''} whitespace-pre-wrap`} {...props} />,
                      strong: ({node, ...props}) => <strong className="font-bold text-white" {...props} />
                    }}
                  >{msg.content}</ReactMarkdown>
                ) : (
                  <p className={msg.rebuttal ? 'mb-4' : ''} style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                )}
                {msg.rebuttal && (
                  <div className="text-xs text-gray-400 border-t border-white/10 pt-3 mt-3 inline-block">
                    <span className="text-gray-500 mr-1">&gt;</span> Rebuttal: {msg.rebuttal}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hover action buttons - 20px icons */}
      {!msg.isGenerating && msg.content && (
        <div className={`flex items-center gap-1.5 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'human' ? 'mr-3' : 'ml-3'}`}>
          {msg.role === 'human' && (
            <button
              onClick={() => onEdit(msg)}
              className="w-[30px] h-[30px] flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-colors border border-white/5"
              title="Edit"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>edit</span>
            </button>
          )}
          <button
            onClick={() => onCopy(msg.content)}
            className="w-[30px] h-[30px] flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-colors border border-white/5"
            title="Copy"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>content_copy</span>
          </button>
          {msg.role === 'ai' && (
            <>
              <button
                onClick={() => onPlay(msg)}
                className={`w-[30px] h-[30px] flex items-center justify-center rounded-lg transition-colors border ${isPlaying ? 'bg-white/15 text-white border-white/20' : 'bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white border-white/5'}`}
                title={isPlaying ? "Stop" : "Play"}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{isPlaying ? 'stop' : 'play_arrow'}</span>
              </button>
              <button
                onClick={() => onRegenerate(msg)}
                className="w-[30px] h-[30px] flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-colors border border-white/5"
                title="Regenerate"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>refresh</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;