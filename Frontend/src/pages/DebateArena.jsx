import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Bot, User, Loader2, Sparkles, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BASE_URL } from '../config';

const BACKEND_URL = `${BASE_URL}/chat.php`;

const MODEL_MAP = {
  DeepSeek: 'deepseek-v3.1:671b-cloud',
  Gemini: 'gemini-2.5-flash',
  ChatGPT: 'gpt-oss:120b-cloud',
  Grok: 'gpt-oss:120b-cloud',
  Claude: 'gpt-oss:120b-cloud',
  online: 'deepseek-v3.1:671b-cloud',
};

// ─── Speech Helpers ──────────────────────────────────────────
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const speakText = (text, onStart, onEnd) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  utterance.volume = 1;

  // Try to pick a good English voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) => v.name.includes('Google') && v.lang.startsWith('en')
  ) || voices.find((v) => v.lang.startsWith('en'));
  if (preferred) utterance.voice = preferred;

  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;

  window.speechSynthesis.speak(utterance);
};

const stopSpeaking = () => {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
};

// ─── Component ───────────────────────────────────────────────
const DebateArena = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { topic, opponent } = location.state || {};

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastSpokenIndexRef = useRef(-1);

  const modelName = MODEL_MAP[opponent] || 'deepseek-r1';

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Load voices (needed for some browsers)
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Set initial system message with topic context
  useEffect(() => {
    if (topic) {
      setMessages([
        {
          role: 'assistant',
          content: `Welcome to the Debate Arena! 🎯\n\nThe topic is: "${topic}"\n\nI'm ${opponent || 'your AI opponent'}, and I'm ready to debate. Share your opening argument or ask me to take a position, and let's begin!`,
        },
      ]);
    }
  }, [topic, opponent]);

  // Auto-speak new AI messages when streaming completes
  useEffect(() => {
    if (!autoSpeak || isLoading) return;
    const lastMsg = messages[messages.length - 1];
    const lastIndex = messages.length - 1;
    if (
      lastMsg?.role === 'assistant' &&
      lastMsg.content &&
      lastIndex > lastSpokenIndexRef.current &&
      lastIndex > 0 // skip welcome message
    ) {
      lastSpokenIndexRef.current = lastIndex;
      speakText(
        lastMsg.content,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    }
  }, [messages, isLoading, autoSpeak]);

  // ─── Speech-to-Text ──────────────────────────────────────
  const toggleListening = useCallback(() => {
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please use Chrome.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = input;

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += (finalTranscript ? ' ' : '') + transcript;
        } else {
          interim = transcript;
        }
      }
      setInput(finalTranscript + (interim ? ' ' + interim : ''));
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);

    // Stop any TTS while listening
    stopSpeaking();
    setIsSpeaking(false);
  }, [isListening, input]);

  // ─── Speak specific message ──────────────────────────────
  const handleSpeakMessage = (content) => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(
        content,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    }
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    // Stop listening if active
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    // Stop speaking
    stopSpeaking();
    setIsSpeaking(false);

    const userMessage = { role: 'user', content: trimmed };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    // Build messages array for API (include system prompt)
    const apiMessages = [
      {
        role: 'system',
        content: `You are a skilled debater participating in a structured debate. The topic is: "${topic}". You are playing the role of ${opponent || 'an AI debater'}. Be articulate, use evidence-based arguments, and maintain a respectful but challenging tone. Keep responses focused and concise (2-3 paragraphs max).`,
      },
      ...updatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    try {
      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          messages: apiMessages,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      // Add placeholder for assistant message
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        // Ollama streams JSON objects line by line
        const lines = chunk.split('\n').filter((l) => l.trim());
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.message?.content) {
              assistantContent += parsed.message.content;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: 'assistant',
                  content: assistantContent,
                };
                return updated;
              });
            }
            if (parsed.error) {
              throw new Error(parsed.error);
            }
          } catch (e) {
            if (e.message !== 'Unexpected end of JSON input' && !e.message.includes('JSON')) {
              console.error('Stream parse error:', e);
            }
          }
        }
      }

      if (!assistantContent) {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: 'assistant',
            content: '⚠️ No response received from the model. Please try again.',
          };
          return updated;
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev.filter((m) => m.content !== ''),
        {
          role: 'assistant',
          content: `⚠️ Error: ${error.message}. Make sure the backend server is running on port 8000.`,
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Redirect if no topic/opponent
  if (!topic || !opponent) {
    return (
      <div className="min-h-screen bg-[#030412] flex items-center justify-center">
        <div className="text-center">
          <p className="text-neutral-400 text-lg mb-4">No debate topic selected.</p>
          <button
            onClick={() => navigate('/debate')}
            className="px-6 py-3 bg-white text-black font-semibold rounded-full hover:bg-neutral-200 transition-colors"
          >
            Go to Debate Setup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#030412] flex flex-col overflow-hidden">
      {/* Background Effects */}
      <div className="fixed top-[-20%] left-[-10%] w-[40%] h-[40%] border-[5px] border-aqua/20 rounded-full blur-[120px] opacity-20 pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[40%] h-[40%] border-[5px] border-lavender/20 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      {/* Header */}
      <header className="arena-header">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <button
            onClick={() => navigate('/debate')}
            className="p-2 rounded-xl hover:bg-white/10 transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-white truncate">{topic}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-neutral-400">
                {opponent} • {modelName}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {/* Auto-speak toggle */}
          <button
            onClick={() => {
              setAutoSpeak(!autoSpeak);
              if (autoSpeak) { stopSpeaking(); setIsSpeaking(false); }
            }}
            className={`p-2 rounded-xl transition-all duration-200 ${
              autoSpeak
                ? 'bg-aqua/20 text-aqua'
                : 'bg-white/5 text-neutral-500 hover:text-white'
            }`}
            title={autoSpeak ? 'Auto-speak ON' : 'Auto-speak OFF'}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <Sparkles className="w-4 h-4 text-aqua" />
          <span className="text-xs text-neutral-500 hidden sm:inline">Debate Arena</span>
        </div>
      </header>

      {/* Chat Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-6 arena-chat-scroll">
        <div className="max-w-3xl mx-auto space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="arena-avatar arena-avatar-ai shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`arena-bubble ${
                    msg.role === 'user' ? 'arena-bubble-user' : 'arena-bubble-ai'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                  {/* Speak button on AI messages */}
                  {msg.role === 'assistant' && msg.content && i > 0 && (
                    <button
                      onClick={() => handleSpeakMessage(msg.content)}
                      className="arena-speak-btn mt-2"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="arena-avatar arena-avatar-user shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isLoading && messages[messages.length - 1]?.content === '' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 justify-start"
            >
              <div className="arena-avatar arena-avatar-ai shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="arena-bubble arena-bubble-ai">
                <div className="flex items-center gap-1.5">
                  <div className="arena-typing-dot" style={{ animationDelay: '0ms' }} />
                  <div className="arena-typing-dot" style={{ animationDelay: '150ms' }} />
                  <div className="arena-typing-dot" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Input Bar */}
      <div className="arena-input-bar">
        <div className="max-w-3xl mx-auto w-full">
          <div className="arena-input-container">
            {/* Mic button */}
            <button
              onClick={toggleListening}
              disabled={isLoading}
              className={`arena-mic-btn ${isListening ? 'arena-mic-active' : ''}`}
              title={isListening ? 'Stop listening' : 'Start voice input'}
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? 'Listening... speak now' : 'Type or speak your argument...'}
              rows={1}
              className="arena-input"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="arena-send-btn"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="text-[11px] text-neutral-600 text-center mt-2">
            {isListening ? (
              <span className="text-aqua animate-pulse">🎙️ Listening... click mic or press Enter to send</span>
            ) : isSpeaking ? (
              <span className="text-lavender animate-pulse">🔊 Speaking...</span>
            ) : (
              'Press Enter to send • Click 🎙️ for voice input • Auto-speak is ' + (autoSpeak ? 'ON' : 'OFF')
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DebateArena;
