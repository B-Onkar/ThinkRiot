import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../routes/Landingpg/Navbar';
import Topic from '../routes/Debate/Topic';
import Opponent from '../routes/Debate/Opponent';

const Debate = () => {
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedOpponent, setSelectedOpponent] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('');
  const [voices, setVoices] = useState([]);
  const navigate = useNavigate();

  // Load TTS voices
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis?.getVoices() || [];
      // Filter out voices that might not be fully available
      const availableVoices = v.filter(voice => voice.name && voice.lang);
      
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        // default to first English voice
        const defaultVoice = availableVoices.find(voice => voice.lang.startsWith('en') && voice.name.includes('Google'))
          || availableVoices.find(voice => voice.lang.startsWith('en'))
          || availableVoices[0];
        if (defaultVoice && !selectedVoice) {
          setSelectedVoice(defaultVoice.name);
        }
      }
    };
    loadVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const previewVoice = (voiceName) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("Hello, I'm ready to debate!");
    const voice = voices.find(v => v.name === voiceName);
    if (voice) utterance.voice = voice;
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  const handleStartDebate = () => {
    const user = localStorage.getItem('user');
    if (!user) {
      navigate('/sign-in');
      return;
    }
    if (selectedTopic && selectedOpponent) {
      navigate('/debate/arena', {
        state: { topic: selectedTopic, opponent: selectedOpponent, voiceName: selectedVoice }
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#030412] text-white overflow-x-hidden pb-20 relative ">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] max-w-[500px] border-[5px] border-aqua/30 rounded-full blur-[100px] opacity-30 select-none pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] max-w-[500px] border-[5px] border-lavender/30 rounded-full blur-[100px] opacity-30 select-none pointer-events-none" />

      <Navbar />

      <main className="relative z-10 pt-10">
        <Topic
          selectedTopic={selectedTopic}
          onSelectTopic={setSelectedTopic}
        />

        <AnimatePresence>
          {selectedTopic && (
            <motion.div
              initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
              animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full my-8 max-w-4xl mx-auto" />
              <Opponent
                selectedOpponent={selectedOpponent}
                onSelectOpponent={setSelectedOpponent}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Voice Selection */}
        <AnimatePresence>
          {selectedTopic && selectedOpponent && (
            <motion.div
              initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
              animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full my-8 max-w-4xl mx-auto" />
              <section className="c-space py-10 scroll-m-0">
                <div className="max-w-4xl mx-auto">
                  <div className="text-center mb-8">
                    <h2 className="text-heading text-white mb-3 flex items-center justify-center gap-3">
                      <Volume2 className="w-7 h-7 text-aqua" />Choose AI Voice</h2>
                    <p className="subtext max-w-2xl mx-auto">Select the text-to-speech voice for your AI opponent. This voice will be used when auto-play is enabled.</p>
                  </div>

                  <div className="max-w-xl mx-auto">
                    <div className="relative">
                      <select
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all text-base appearance-none cursor-pointer"
                      >
                        {voices.length === 0 && (
                          <option value="">Loading voices...</option>
                        )}
                        {voices.map((voice, i) => (
                          <option key={`${voice.name}-${i}`} value={voice.name}>
                            {voice.name} ({voice.lang})
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>

                    <button
                      onClick={() => previewVoice(selectedVoice)}
                      className="mt-4 w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl text-white/70 hover:text-white transition-all text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <Volume2 className="w-4 h-4" />Preview Voice</button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedTopic && selectedOpponent && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex justify-center mt-12 mb-20"
            >
              <button
                onClick={handleStartDebate}
                className="group relative px-8 py-4 bg-white text-black font-bold rounded-full text-lg shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] transition-all duration-300 hover:-translate-y-1 flex items-center gap-3 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-700 ease-in-out" />
                <span className="relative z-10">Enter Debate Arena</span>
                <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Debate;