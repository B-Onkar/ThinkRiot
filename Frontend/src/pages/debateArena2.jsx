import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { debateAPI } from '../api/debateAPI';

import Sidebar from '../components/DebateArena/Sidebar';
import Header from '../components/DebateArena/Header';
import ChatArea from '../components/DebateArena/ChatArea';
import InputBar from '../components/DebateArena/InputBar';
import SearchModal from '../components/DebateArena/SearchModal';
import ProfileModal from '../components/DebateArena/ProfileModal';
import NewDebateModal from '../components/DebateArena/NewDebateModal';
import MetricHints from '../components/DebateArena/MetricHints';

import { BASE_URL, OPENROUTER_CONFIG } from '../config';
import { enhanceText } from '../utils/speechEnhancer';

const OPENROUTER_URL = OPENROUTER_CONFIG.apiUrl;
const OPENROUTER_API_KEY = OPENROUTER_CONFIG.apiKey;

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// ─── TTS Helpers ───────────────────────────────────────────
const speakText = (text, voiceName, onStart, onEnd) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();
  if (voiceName) {
    const selected = voices.find(v => v.name === voiceName);
    if (selected) utterance.voice = selected;
  } else {
    const preferred = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en'))
      || voices.find(v => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;
  }

  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
};

const stopSpeaking = () => {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
};

// ─── Generate unique ID ────────────────────────────────────
let msgIdCounter = 0;
const genId = () => `msg-${Date.now()}-${++msgIdCounter}`;

// ─── Main Component ────────────────────────────────────────
const DebateArena = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { topic: initialTopic, opponent: initialOpponent, voiceName: initialVoice } = location.state || {};

  // ─── State ──────────────────────────────────────────────
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isNewDebateModalOpen, setIsNewDebateModalOpen] = useState(false);

  // User (from localStorage after sign-in)
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });

  // Chat state
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [dbDebateId, setDbDebateId] = useState(null); // DB id for current debate

  // Debate setup
  const [showOpeningSelector, setShowOpeningSelector] = useState(true);

  // Audio
  const [isListening, setIsListening] = useState(false);
  const [autoPlayVoice, setAutoPlayVoice] = useState(true);
  const [currentPlayingId, setCurrentPlayingId] = useState(null);
  const [voiceName, setVoiceName] = useState(initialVoice || '');

  // API
  const [isGenerating, setIsGenerating] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [warningCount, setWarningCount] = useState(0);

  // Timer
  const [sessionDuration, setSessionDuration] = useState('00:00');
  const timerStartRef = useRef(null);

  // Refs
  const recognitionRef = useRef(null);
  const lastSpokenIndexRef = useRef(-1);
  const abortControllerRef = useRef(null);
  const generationTimeoutRef = useRef(null);

  // ─── Current Chat helpers ───────────────────────────────
  const currentChat = chats.find(c => c.id === currentChatId);
  const messages = currentChat?.messages || [];
  const hasUserInput = messages.some(m => m.role === 'human');

  const updateCurrentChat = useCallback((updater) => {
    setChats(prev => prev.map(c =>
      c.id === currentChatId ? (typeof updater === 'function' ? updater(c) : { ...c, ...updater }) : c
    ));
  }, [currentChatId]);

  const setMessages = useCallback((msgUpdater) => {
    updateCurrentChat(c => ({
      ...c,
      messages: typeof msgUpdater === 'function' ? msgUpdater(c.messages) : msgUpdater
    }));
  }, [updateCurrentChat]);

  // ─── Load debates from DB on mount ──────────────────────
  useEffect(() => {
    const loadDebates = async () => {
      if (!user?.id) return;
      try {
        const data = await debateAPI.list(user.id);
        if (data.success && data.debates?.length > 0) {
          const dbChats = data.debates.map(d => ({
            id: `db-${d.id}`,
            dbId: d.id,
            title: d.title,
            topic: d.topic,
            model: d.model,
            modelName: d.model_name,
            messages: [],
            pinned: d.pinned,
            createdAt: d.created_at,
            isScored: d.is_scored // Assume backend provides this or we check if scores exist
          }));
          setChats(prev => [...prev, ...dbChats]);
        }
      } catch (e) { console.error('Failed to load debates:', e); }
    };
    loadDebates();
  }, [user]);

  // ─── Initialize first chat from navigation state ────────
  useEffect(() => {
    if (initialTopic && initialOpponent) {
      const chatId = `chat-${Date.now()}`;
      const modelName = initialOpponent.split('/').pop().split(':')[0];
      const title = initialTopic.length > 40 ? initialTopic.substring(0, 40) + '...' : initialTopic;

      const newChat = {
        id: chatId,
        title,
        topic: initialTopic,
        model: initialOpponent,
        modelName,
        messages: [],
        pinned: false,
        createdAt: Date.now()
      };

      setChats(prev => [newChat, ...prev]);
      setCurrentChatId(chatId);
      setShowOpeningSelector(true);

      // Save to DB
      if (user?.id) {
        debateAPI.create({
          userId: user.id, title, topic: initialTopic,
          model: initialOpponent, modelName, voiceName: initialVoice || ''
        }).then(data => {
          if (data.success && data.debate) {
            setChats(prev => prev.map(c =>
              c.id === chatId ? { ...c, dbId: data.debate.id } : c
            ));
            setDbDebateId(data.debate.id);
          }
        }).catch(e => console.error('Failed to save debate:', e));
      }
    }
  }, []);

  // ─── Timer ──────────────────────────────────────────────
  useEffect(() => {
    if (!currentChatId || showOpeningSelector || currentChat?.isScored) {
      setSessionDuration('00:00');
      return;
    }
    timerStartRef.current = Date.now();
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - timerStartRef.current) / 1000);
      const m = Math.floor(diff / 60).toString().padStart(2, '0');
      const s = (diff % 60).toString().padStart(2, '0');
      setSessionDuration(`${m}:${s}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentChatId, showOpeningSelector, currentChat?.isScored]);

  // ─── Keyboard shortcuts ─────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        setIsNewDebateModalOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsSidebarCollapsed(prev => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setIsProfileModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ─── Load voices ────────────────────────────────────────
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }, []);

  // ─── Cleanup on unmount ─────────────────────────────────
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recognitionRef.current) recognitionRef.current.stop();
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // ─── Auto-speak new AI messages ─────────────────────────
  useEffect(() => {
    if (!autoPlayVoice || isGenerating) return;
    const lastMsg = messages[messages.length - 1];
    const lastIndex = messages.length - 1;
    if (
      lastMsg?.role === 'ai' &&
      lastMsg.content &&
      !lastMsg.isGenerating &&
      lastIndex > lastSpokenIndexRef.current
    ) {
      lastSpokenIndexRef.current = lastIndex;
      speakText(
        lastMsg.content,
        voiceName,
        () => setCurrentPlayingId(lastMsg.id),
        () => setCurrentPlayingId(null)
      );
    }
  }, [messages, isGenerating, autoPlayVoice, voiceName]);

  // ─── STT ────────────────────────────────────────────────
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

    let finalTranscript = inputValue;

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
      setInputValue(finalTranscript + (interim ? ' ' + interim : ''));
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => {
      setIsListening(false);
      // Automatically enhance the text when user stops speaking
      setInputValue(prev => {
        const enhanced = enhanceText(prev).text;
        return enhanced;
      });
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    stopSpeaking();
    setCurrentPlayingId(null);
  }, [isListening, inputValue]);

  // ─── Send message ───────────────────────────────────────
  const handleSend = useCallback(async () => {
    // Enhance text (add punctuation if missing) before sending
    const enhanced = enhanceText(inputValue).text;
    const trimmed = enhanced.trim();
    if (!trimmed || isGenerating || !currentChat) return;

    // Stop listening
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    stopSpeaking();
    setCurrentPlayingId(null);

    const now = new Date();
    const timestamp = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    const userMsg = {
      id: genId(),
      role: 'human',
      content: trimmed,
      timestamp
    };

    const aiPlaceholder = {
      id: genId(),
      role: 'ai',
      model: currentChat.modelName,
      content: '',
      timestamp: 'Thinking...',
      isGenerating: true
    };

    setMessages(prev => [...prev, userMsg, aiPlaceholder]);
    setInputValue('');
    setIsGenerating(true);
    startGenerationTimeout();

    // Save user message to DB
    saveMessageToDB('human', trimmed, '', timestamp);

    // Build API messages
    const apiMessages = [
      {
        role: 'system',
        content: `You're in a casual but sharp debate on: "${currentChat.topic}". 
        
        CRITICAL RULE: If the user's latest message is COMPLETELY IRRELEVANT or OFF-TOPIC (meaning it has nothing to do with the debate topic), you MUST:
        1. Start your response with the exact tag: [OFF_TOPIC]
        2. Give a sharp, firm warning to the user to stay on topic.
        3. Do NOT engage with the off-topic content.
        
        Otherwise, if they ARE on topic, reply like a real person would in a verbal debate — keep it short (3-5 sentences max), punchy, and conversational. No essays, no bullet points. Challenge them directly. Sound human, not like an AI.`
      },
      ...messages.map(m => ({
        role: m.role === 'human' ? 'user' : 'assistant',
        content: m.content
      })),
      { role: 'user', content: trimmed }
    ];

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.session_token || ''}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'ThinkRiot Debate'
        },
        body: JSON.stringify({
          model: currentChat.model,
          messages: apiMessages,
          stream: true
        }),
        signal: controller.signal
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        
        // Handle Rate Limit Error (429)
        if (chunk.includes('"code":429') || chunk.includes('rate-limited')) {
          throw new Error("MODEL_RATE_LIMITED");
        }

        const lines = chunk.split('\n').filter(l => l.trim());

        for (const line of lines) {
          const cleanLine = line.startsWith('data: ') ? line.slice(6) : line;
          if (cleanLine === '[DONE]') continue;
          try {
            const parsed = JSON.parse(cleanLine);
            // OpenRouter format: choices[0].delta.content
            const content = parsed.choices?.[0]?.delta?.content || parsed.message?.content || '';
            if (content) {
              assistantContent += content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: assistantContent,
                  isGenerating: true
                };
                return updated;
              });
            }
          } catch (e) {
            // Skip unparseable chunks
          }
        }
      }

      // Finalize
      const finalTimestamp = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      let finalContent = assistantContent || 'The opponent remained silent.';

      const isOffTopic = finalContent.includes('[OFF_TOPIC]');
      if (isOffTopic) {
        finalContent = finalContent.replace('[OFF_TOPIC]', '').trim();
      }

      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: finalContent,
          timestamp: finalTimestamp,
          isGenerating: false,
          isWarning: isOffTopic
        };
        return updated;
      });

      // Save AI message to DB
      if (assistantContent) saveMessageToDB('ai', assistantContent, currentChat.modelName, finalTimestamp);
      setIsGenerating(false);
    } catch (error) {
      if (error.name === 'AbortError') return;
      console.error(error);
      
      let errorMessage = "The opponent remained silent.";
      if (error.message === "MODEL_RATE_LIMITED") {
        errorMessage = "The model is experiencing high demand. Please try again later.";
      }

      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: errorMessage,
          timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
          isGenerating: false,
          isError: error.message === "MODEL_RATE_LIMITED"
        };
        return updated;
      });
      setIsGenerating(false);
      console.error('Silent API Error:', error);
      // We don't show the error to the user if it's not a rate limit. 
      // The timeout started by startGenerationTimeout() will handle it after 1 minute.
    } finally {
      // Note: We don't set isGenerating(false) here because if it's an error, 
      // we want to stay in "Thinking" state until the timeout hits.
      abortControllerRef.current = null;
    }
  }, [inputValue, isGenerating, currentChat, messages, isListening]);

  // ─── Stop generation ────────────────────────────────────
  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsGenerating(false);
    setMessages(prev => {
      const updated = [...prev];
      if (updated.length > 0 && updated[updated.length - 1].isGenerating) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          isGenerating: false,
          timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
        };
      }
      return updated;
    });
  };

  // ─── Opening statement ──────────────────────────────────
  const handleOpeningChoice = async (who) => {
    setShowOpeningSelector(false);
    if (who === 'ai' && currentChat) {
      // AI gives opening statement
      const aiPlaceholder = {
        id: genId(),
        role: 'ai',
        model: currentChat.modelName,
        content: '',
        timestamp: 'Thinking...',
        isGenerating: true
      };
      setMessages([aiPlaceholder]);
      setIsGenerating(true);
      startGenerationTimeout();

      const apiMessages = [
        {
          role: 'system',
          content: `You're about to start a casual but sharp debate on: "${currentChat.topic}". Give a bold, punchy opening statement — like how a real person would kick off a debate. Keep it short (3-5 sentences), direct, and conversational. No essays. Sound human, be opinionated, and set the tone for a lively back-and-forth.`
        },
        { role: 'user', content: `Please give your opening statement on the topic: "${currentChat.topic}"` }
      ];

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(OPENROUTER_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user?.session_token || ''}`,
            'HTTP-Referer': window.location.origin,
            'X-Title': 'ThinkRiot Debate'
          },
          body: JSON.stringify({ model: currentChat.model, messages: apiMessages, stream: true }),
          signal: controller.signal
        });

        if (!response.ok) throw new Error(`API error: ${response.status}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let content = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter(l => l.trim());
          for (const line of lines) {
            const cleanLine = line.startsWith('data: ') ? line.slice(6) : line;
            if (cleanLine === '[DONE]') continue;
            try {
              const parsed = JSON.parse(cleanLine);
              const c = parsed.choices?.[0]?.delta?.content || parsed.message?.content || '';
              if (c) {
                content += c;
                setMessages([{
                  ...aiPlaceholder,
                  content,
                  isGenerating: true
                }]);
              }
            } catch (e) { }
          }
        }

        const ts = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        const finalContent = content || 'The opponent remained silent.';
        setMessages([{
          ...aiPlaceholder,
          content: finalContent,
          timestamp: ts,
          isGenerating: false
        }]);

        // Save AI opening statement to DB
        if (content) saveMessageToDB('ai', content, currentChat.modelName, ts);
        setIsGenerating(false);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
          setMessages([{
            ...aiPlaceholder,
            content: `The opponent remained silent.`,
            timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
            isGenerating: false
          }]);
          console.error('Silent API Error (Opening):', error);
        }
      } finally {
        // We stay in "isGenerating" if it's an error so the timeout can fire
        abortControllerRef.current = null;
      }
    }
  };

  // ─── Message Actions ────────────────────────────────────
  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
  };

  const handlePlay = (msg) => {
    if (currentPlayingId === msg.id) {
      stopSpeaking();
      setCurrentPlayingId(null);
    } else {
      speakText(
        msg.content,
        voiceName,
        () => setCurrentPlayingId(msg.id),
        () => setCurrentPlayingId(null)
      );
    }
  };

  const handleEdit = (msg) => {
    setInputValue(msg.content);
    // Remove this message and everything after it
    setMessages(prev => {
      const idx = prev.findIndex(m => m.id === msg.id);
      return idx >= 0 ? prev.slice(0, idx) : prev;
    });
  };

  const handleRegenerate = async (msg) => {
    // Remove from this AI message and re-send
    const idx = messages.findIndex(m => m.id === msg.id);
    if (idx < 0) return;

    const previousMessages = messages.slice(0, idx);
    setMessages(previousMessages);

    // Find last user message
    const lastUserMsg = [...previousMessages].reverse().find(m => m.role === 'human');
    if (!lastUserMsg || !currentChat) return;

    setIsGenerating(true);
    const aiPlaceholder = {
      id: genId(),
      role: 'ai',
      model: currentChat.modelName,
      content: '',
      timestamp: 'Thinking...',
      isGenerating: true
    };
    setMessages(prev => [...prev, aiPlaceholder]);
    startGenerationTimeout();

    const apiMessages = [
      {
        role: 'system',
        content: `You're in a casual but sharp debate on: "${currentChat.topic}". Reply like a real person — short (3-5 sentences max), punchy, conversational. No essays or bullet points. Sound human, not like an AI.`
      },
      ...previousMessages.map(m => ({
        role: m.role === 'human' ? 'user' : 'assistant',
        content: m.content
      }))
    ];

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.session_token || ''}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'ThinkRiot Debate'
        },
        body: JSON.stringify({ model: currentChat.model, messages: apiMessages, stream: true }),
        signal: controller.signal
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let content = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(l => l.trim());
        for (const line of lines) {
          const cleanLine = line.startsWith('data: ') ? line.slice(6) : line;
          if (cleanLine === '[DONE]') continue;
          try {
            const parsed = JSON.parse(cleanLine);
            const c = parsed.choices?.[0]?.delta?.content || parsed.message?.content || '';
            if (c) {
              content += c;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { ...updated[updated.length - 1], content, isGenerating: true };
                return updated;
              });
            }
          } catch (e) { }
        }
      }

      const ts = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { ...updated[updated.length - 1], content: content || '⚠️ No response', timestamp: ts, isGenerating: false };
        return updated;
      });

      if (content) saveMessageToDB('ai', content, currentChat?.modelName, ts);
      setIsGenerating(false);
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error(error);
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: `The opponent remained silent.`,
            timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
            isGenerating: false
          };
          return updated;
        });
        console.error('Silent API Error (Regenerate):', error);
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  // ─── Leave Debate ─────────────────────────────────────────
  const handleLeaveDebate = async () => {
    if (messages.length === 0) {
      if (window.confirm("You are leaving an empty debate. Please do not do this frequently.")) {
        navigate('/');
      }
    } else {
      if (window.confirm("Leaving this debate midway will cost you 50 XP. Are you sure?")) {
        // Deduct XP
        try {
          await fetch(`${BASE_URL}/profile.php?action=deduct_xp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: user?.id, amount: 50 })
          });
        } catch (e) {
          console.error("Failed to deduct XP:", e);
        }
        navigate('/');
      }
    }
  };

  // ─── End Debate ─────────────────────────────────────────
  const [isScoringDebate, setIsScoringDebate] = useState(false);

  const handleEndDebate = async (retryArg = 0) => {
    if (!hasUserInput) return;
    // stopSpeaking();
    // if (recognitionRef.current) recognitionRef.current.stop();
    // if (abortControllerRef.current) abortControllerRef.current.abort();
     // If called from onClick, retryArg is the event object. Default to 0.
    const retryCount = typeof retryArg === 'number' ? retryArg : 0;
    
    if (retryCount === 0) {
      stopSpeaking();
      if (recognitionRef.current) recognitionRef.current.stop();
      if (abortControllerRef.current) abortControllerRef.current.abort();
      setIsScoringDebate(true);
    }

    // Attempt scoring
    // setIsScoringDebate(true);
    try {
      const chat = chats.find(c => c.id === currentChatId);
      const res = await fetch(`${BASE_URL}/scoring.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          debate_id: chat?.dbId || dbDebateId || null,
          user_id: user?.id || 0,
          topic: chat?.topic || '',
          model: chat?.model || 'gemini-2.5-flash',
          messages: messages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error("Network response was not ok");

      const data = await res.json();
      if (data.success && data.scores) {
        navigate('/debate/score', {
          state: {
            scores: data.scores,
            topic: chat?.topic || '',
            modelName: chat?.modelName || 'AI',
          }
        });
        setIsScoringDebate(false);
        return;
      } else {
        throw new Error(data.message || "Scoring logic failed");
      }
    } catch (e) {
    //   console.error('Scoring failed:', e);
    //   alert('An error occurred while generating the score. Please check the server logs. Details: ' + e.message);
    // } finally {
    //   setIsScoringDebate(false);
      console.error(`Scoring attempt ${retryCount + 1} failed:`, e);
      if (retryCount < 2) {
        // Silent retry after 1.5s
        setTimeout(() => handleEndDebate(retryCount + 1), 1500);
      } else {
        setIsScoringDebate(false);
        // If everything fails, maybe just go back home or show a subtle message
        // but the user said "not showing anything to user side"
      }
    }
  };

  // ─── Chat management ───────────────────────────────────
  const handlePinChat = (chatId) => {
    const chat = chats.find(c => c.id === chatId);
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, pinned: !c.pinned } : c));
    if (chat?.dbId) debateAPI.update(chat.dbId, { pinned: !chat.pinned }).catch(console.error);
  };

  const handleRenameChat = (chatId, newTitle) => {
    const chat = chats.find(c => c.id === chatId);
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
    if (chat?.dbId) debateAPI.update(chat.dbId, { title: newTitle }).catch(console.error);
  };

  const handleDeleteChat = (chatId) => {
    const chat = chats.find(c => c.id === chatId);
    setChats(prev => prev.filter(c => c.id !== chatId));
    if (currentChatId === chatId) {
      const remaining = chats.filter(c => c.id !== chatId);
      setCurrentChatId(remaining.length > 0 ? remaining[0].id : null);
    }
    if (chat?.dbId) debateAPI.delete(chat.dbId).catch(console.error);
  };

  // ─── Load messages when switching to a DB debate ────────
  const handleSelectChat = async (id) => {
    setCurrentChatId(id);
    const chat = chats.find(c => c.id === id);
    setShowOpeningSelector(chat?.messages?.length === 0);
    if (chat?.dbId && chat.messages.length === 0) {
      setIsChatLoading(true);
      try {
        const data = await debateAPI.get(chat.dbId);
        if (data.success && data.messages?.length > 0) {
          const loadedMsgs = data.messages.map((m, i) => ({
            id: `db-msg-${m.id}`,
            role: m.role === 'user' ? 'human' : 'ai',
            content: m.content,
            model: m.model || '',
            timestamp: m.timestamp || '',
            isGenerating: false
          }));
          setChats(prev => prev.map(c =>
            c.id === id ? { ...c, messages: loadedMsgs } : c
          ));
        }
      } catch (e) { console.error('Failed to load messages:', e); }
      finally { setIsChatLoading(false); }
    }
    setDbDebateId(chat?.dbId || null);
  };

  const handleNewDebateFromModal = async ({ model, voiceName: newVoice, topic }) => {
    const chatId = `chat-${Date.now()}`;
    const modelName = model.split('/').pop().split(':')[0];
    const title = topic.length > 40 ? topic.substring(0, 40) + '...' : topic;

    const newChat = {
      id: chatId, title, topic, model, modelName,
      messages: [], pinned: false, createdAt: Date.now()
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(chatId);
    setVoiceName(newVoice);
    setShowOpeningSelector(true);
    lastSpokenIndexRef.current = -1;

    // Save to DB
    if (user?.id) {
      try {
        const data = await debateAPI.create({
          userId: user.id, title, topic, model, modelName, voiceName: newVoice || ''
        });
        if (data.success && data.debate) {
          setChats(prev => prev.map(c =>
            c.id === chatId ? { ...c, dbId: data.debate.id } : c
          ));
          setDbDebateId(data.debate.id);
        }
      } catch (e) { console.error('Failed to save debate:', e); }
    }
  };

  // ─── Graceful Failure Helper ────────────────────────────
  const startGenerationTimeout = useCallback(() => {
    if (generationTimeoutRef.current) clearTimeout(generationTimeoutRef.current);
    generationTimeoutRef.current = setTimeout(() => {
      if (isGenerating) {
        const ts = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        const surrenderMsg = "The system is unable to formulate a counterargument to your point. You have won this round.";
        
        setMessages(prev => {
          const updated = [...prev];
          if (updated.length > 0 && updated[updated.length - 1].isGenerating) {
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: surrenderMsg,
              timestamp: ts,
              isGenerating: false
            };
          }
          return updated;
        });
        
        setIsGenerating(false);
        if (abortControllerRef.current) abortControllerRef.current.abort();
        
        // Auto-end debate after a short delay so they can read the message
        setTimeout(() => {
          handleEndDebate();
        }, 3000);
      }
    }, 60000); // 1 minute
  }, [isGenerating, handleEndDebate, setMessages, handleEndDebate]);

  // ─── Helper: save message to DB ─────────────────────────
  const saveMessageToDB = useCallback((role, content, model, timestamp) => {
    const chat = chats.find(c => c.id === currentChatId);
    const dId = chat?.dbId || dbDebateId;
    if (!dId) return;
    debateAPI.saveMessage({
      debateId: dId,
      role: role === 'human' ? 'user' : 'assistant',
      content, model: model || '', timestamp: timestamp || ''
    }).catch(e => console.error('Failed to save message:', e));
  }, [currentChatId, chats, dbDebateId]);

  // ─── Render ─────────────────────────────────────────────
  return (
    <div className="h-screen flex overflow-hidden antialiased selection:bg-white/20 selection:text-white relative bg-[#050505] text-[#e5e5e5] font-sans">
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        chats={chats}
        onSelectChat={handleSelectChat}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <NewDebateModal
        isOpen={isNewDebateModalOpen}
        onClose={() => setIsNewDebateModalOpen(false)}
        onStartDebate={handleNewDebateFromModal}
      />

      <Sidebar
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        chats={chats}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
        onNewDebate={() => setIsNewDebateModalOpen(true)}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onPinChat={handlePinChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        autoPlayVoice={autoPlayVoice}
        onToggleAutoPlay={() => {
          setAutoPlayVoice(!autoPlayVoice);
          if (autoPlayVoice) { stopSpeaking(); setCurrentPlayingId(null); }
        }}
      />

      <main className="flex-1 flex flex-col h-full relative bg-[#050505] transition-all duration-300">
        <Header
          topic={currentChat?.topic}
          sessionDuration={sessionDuration}
          canEndDebate={hasUserInput}
          onEndDebate={handleEndDebate}
          onLeaveDebate={handleLeaveDebate}
          isScoring={isScoringDebate}
          warningCount={warningCount}
        />

        {/* Opening Statement Selector */}
        {showOpeningSelector && currentChat && messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-2xl font-light text-white tracking-wide mb-2">Who gives the opening statement?</h3>
              <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto">Choose who will start the debate with the first argument</p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => handleOpeningChoice('user')}
                  className="group px-8 py-4 bg-[#111] border border-[#2a2a2a] rounded-2xl hover:border-white/30 hover:bg-white/5 transition-all hover:-translate-y-1"
                >
                  <span className="material-symbols-outlined text-[32px] text-gray-400 group-hover:text-white mb-2 block">person</span>
                  <div className="text-white font-medium mb-1">I'll Start</div>
                  <div className="text-gray-500 text-xs">Give your opening argument</div>
                </button>
                <button
                  onClick={() => handleOpeningChoice('ai')}
                  className="group px-8 py-4 bg-[#111] border border-[#2a2a2a] rounded-2xl hover:border-white/30 hover:bg-white/5 transition-all hover:-translate-y-1"
                >
                  <span className="material-symbols-outlined text-[32px] text-gray-400 group-hover:text-white mb-2 block fill-1">smart_toy</span>
                  <div className="text-white font-medium mb-1">AI Starts</div>
                  <div className="text-gray-500 text-xs">Let {currentChat.modelName} open</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Area — show when not in opening selector */}
        {(!showOpeningSelector || messages.length > 0) && (
          <ChatArea
            messages={messages}
            isLoading={isChatLoading}
            onEdit={handleEdit}
            onCopy={handleCopy}
            onPlay={handlePlay}
            onRegenerate={handleRegenerate}
            currentPlayingId={currentPlayingId}
          />
        )}

        {(!showOpeningSelector || messages.length > 0) && (
          <InputBar
            inputValue={inputValue}
            onInputChange={setInputValue}
            onSend={handleSend}
            isListening={isListening}
            onToggleListening={toggleListening}
            isGenerating={isGenerating}
            onStopGenerating={handleStopGenerating}
            disabled={isGenerating}
          />
        )}
      </main>
    </div>
  );
}

export default DebateArena;