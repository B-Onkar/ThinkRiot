import React, { useRef } from 'react';
import MessageBubble from './MessageBubble';

const ChatArea = ({ messages, isLoading, onEdit, onCopy, onPlay, onRegenerate, currentPlayingId }) => {
  const chatEndRef = useRef(null);

  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-48 scroll-smooth scrollbar-hide" id="chat-container">
      {messages.length === 0 && isLoading ? (
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-white/10 border-t-aqua rounded-full animate-spin mb-4"/>
            <p className="text-gray-500 font-light tracking-widest text-xs uppercase">Loading History...</p>
          </div>
        </div>
      ) : (
        <>
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-gray-600">
                <span className="material-symbols-outlined text-[48px] mb-4 block opacity-30">forum</span>
                <p className="text-lg font-light tracking-wide">Start the debate by typing your argument</p>
              </div>
            </div>
          )}
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              onEdit={onEdit}
              onCopy={onCopy}
              onPlay={onPlay}
              onRegenerate={onRegenerate}
              currentPlayingId={currentPlayingId}
            />
          ))}
        </>
      )}
      <div ref={chatEndRef} />
    </div>
  );
};

export default ChatArea;