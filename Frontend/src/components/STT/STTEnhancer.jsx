import React, { useState, useEffect, useRef } from 'react';
import { basicFix, enhanceText } from '../../utils/speechEnhancer';
import { motion, AnimatePresence } from 'framer-motion';

const STTEnhancer = () => {
  const [rawInput, setRawInput] = useState('');
  const [processedData, setProcessedData] = useState({ text: '', tone: 'neutral' });
  const [displayText, setDisplayText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const typingTimerRef = useRef(null);

  // Colors based on tone
  const toneColors = {
    question: 'text-blue-400',
    excited: 'text-green-400',
    aggressive: 'text-red-400',
    neutral: 'text-gray-400'
  };

  const handleProcess = () => {
    if (!rawInput.trim()) return;
    
    setIsProcessing(true);
    const result = enhanceText(rawInput);
    setProcessedData(result);
    setDisplayText(''); // Reset typing animation
    
    // Clear existing timer
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    
    // Typing Animation logic
    let index = 0;
    typingTimerRef.current = setInterval(() => {
      if (index < result.text.length) {
        setDisplayText(prev => prev + result.text.charAt(index));
        index++;
      } else {
        clearInterval(typingTimerRef.current);
        setIsProcessing(false);
      }
    }, 15); // 15ms speed as per requirements (10-20ms)
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto p-8 bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
        <span className="material-symbols-outlined text-aqua">mic_external_on</span>
        STT Smart Enhancer
      </h2>

      {/* Input Section */}
      <div className="mb-8">
        <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block ml-1">Speech Input (Mock)</label>
        <textarea
          className="w-full bg-[#111] border border-white/10 rounded-2xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-aqua transition-colors min-h-[120px] resize-none"
          placeholder="Speak or type raw text here... (e.g., 'why is this so amazing i hate it')"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
        />
        <button
          onClick={handleProcess}
          disabled={!rawInput.trim() || isProcessing}
          className="mt-4 w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-aqua hover:text-black transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {isProcessing ? 'Processing...' : 'Enhance & Detect Tone'}
        </button>
      </div>

      {/* Output Section */}
      <div className="space-y-6">
        <div>
          <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block ml-1">Raw Stream</label>
          <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-gray-500 italic text-sm min-h-[50px]">
            {rawInput || 'No input detected...'}
          </div>
        </div>

        <AnimatePresence>
          {processedData.text && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative"
            >
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] text-gray-500 uppercase tracking-widest block ml-1">Formatted Output</label>
                <span className={`text-[10px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md border ${
                  processedData.tone === 'question' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                  processedData.tone === 'excited' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                  processedData.tone === 'aggressive' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                  'bg-gray-500/10 border-gray-500/20 text-gray-400'
                }`}>
                  Tone: {processedData.tone}
                </span>
              </div>
              <div className={`p-6 bg-[#050505] rounded-2xl border border-white/10 min-h-[100px] text-lg font-light leading-relaxed ${toneColors[processedData.tone]}`}>
                {displayText}
                {!isProcessing && displayText.length === processedData.text.length && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="inline-block w-1 h-5 bg-white ml-1 align-middle"
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 pt-6 border-t border-white/5">
        <p className="text-[10px] text-gray-600 text-center uppercase tracking-[0.2em]">
          Powered by ThinkRiot Local NLP
        </p>
      </div>
    </div>
  );
};

export default STTEnhancer;
