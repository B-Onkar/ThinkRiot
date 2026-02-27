import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Navbar from '../sections/Landingpg/Navbar';
import Topic from '../sections/Debate/Topic';
import Opponent from '../sections/Debate/Opponent';

const Debate = () => {
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedOpponent, setSelectedOpponent] = useState('');

  const handleStartDebate = () => {
    if (selectedTopic && selectedOpponent) {
      console.log('Starting debate:', { topic: selectedTopic, opponent: selectedOpponent });
      // TODO: Navigate to the actual debate arena or update view state
      alert(`Starting debate...\nTopic: ${selectedTopic}\nOpponent: ${selectedOpponent}\n\n(Future: Navigate to debate arena)`);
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