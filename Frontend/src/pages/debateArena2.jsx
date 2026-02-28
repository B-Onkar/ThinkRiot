import React, { useState, useEffect, useRef } from "react";

export default function DebateArena2() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [voiceAutoPlay, setVoiceAutoPlay] = useState(true);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "human",
      text: "Universal Basic Income (UBI) is a necessary evolution of our social safety net.",
      time: "10:42 AM",
    },
    {
      id: 2,
      role: "ai",
      text: "While UBI addresses safety nets, it risks inflating prices and requires massive funding.",
      time: "10:43 AM",
    },
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const newMessage = {
      id: Date.now(),
      role: "human",
      text: input,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    simulateAIResponse();
  };

  const simulateAIResponse = () => {
    setIsThinking(true);

    setTimeout(() => {
      const aiMessage = {
        id: Date.now() + 1,
        role: "ai",
        text: "That’s an interesting argument. However, have you considered the fiscal sustainability and economic ripple effects?",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsThinking(false);
    }, 2000);
  };

  return (
    <div className="h-screen flex bg-[#030412] text-gray-200 font-sans overflow-hidden">
      
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } transition-all duration-300 bg-[#030412] border-r border-[#1a1c36] flex flex-col`}
      >
        <div className="p-4 flex justify-between items-center">
          {sidebarOpen && <h1 className="text-white font-bold">ThinkRiot</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
        </div>

        <button className="mx-4 my-2 p-2 bg-blue-600/20 text-blue-400 rounded">
          {sidebarOpen ? "New Debate" : "+"}
        </button>

        <div className="flex-1 overflow-y-auto px-4 space-y-2">
          {sidebarOpen && (
            <>
              <p className="text-xs text-gray-500">Today</p>
              <div className="p-2 bg-white/5 rounded">Universal Basic Income</div>
              <div className="p-2 hover:bg-white/5 rounded cursor-pointer">
                Space Exploration Cost
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-[#1a1c36]">
          <div className="flex items-center justify-between text-xs">
            {sidebarOpen && <span>Auto-play AI Voice</span>}
            <input
              type="checkbox"
              checked={voiceAutoPlay}
              onChange={() => setVoiceAutoPlay(!voiceAutoPlay)}
            />
          </div>

          <button
            onClick={() => setProfileOpen(true)}
            className="mt-4 w-full text-left text-sm hover:bg-white/5 p-2 rounded"
          >
            {sidebarOpen ? "Alex Doe" : "👤"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-[#1a1c36] flex items-center justify-center">
          <h2 className="text-lg">Universal Basic Income</h2>
        </header>

        {/* Chat */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className="max-w-3xl mx-auto flex gap-4">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                {msg.role === "human" ? "👤" : "🤖"}
              </div>

              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">
                  {msg.role === "human" ? "Human Argument" : "AI Counterargument"} · {msg.time}
                </div>

                <div
                  className={`p-4 rounded-lg ${
                    msg.role === "human"
                      ? "bg-blue-500/10 border-l-2 border-blue-500"
                      : "bg-purple-500/10 border-l-2 border-purple-500"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="max-w-3xl mx-auto text-purple-400 animate-pulse">
              AI is thinking...
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-[#1a1c36]">
          <div className="max-w-3xl mx-auto flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Present your argument here..."
              className="flex-1 bg-[#0a0c1f] p-3 rounded-lg resize-none focus:outline-none"
              rows={2}
            />
            <button
              onClick={sendMessage}
              className="bg-blue-600 px-4 rounded-lg"
            >
              ↑
            </button>
          </div>
        </div>
      </main>

      {/* Profile Modal */}
      {profileOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
          <div className="bg-[#0a0c1f] p-8 rounded-xl w-96 relative">
            <button
              onClick={() => setProfileOpen(false)}
              className="absolute top-3 right-3"
            >
              ✕
            </button>

            <h3 className="text-xl mb-4">Alex Doe</h3>
            <p className="text-gray-400 text-sm">alex.doe@example.com</p>

            <div className="grid grid-cols-3 gap-4 mt-6 text-center text-sm">
              <div>
                <p className="text-gray-500">Debates</p>
                <p>42</p>
              </div>
              <div>
                <p className="text-gray-500">Avg Score</p>
                <p className="text-blue-400">8.8</p>
              </div>
              <div>
                <p className="text-gray-500">Win Streak</p>
                <p className="text-green-400">5</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}