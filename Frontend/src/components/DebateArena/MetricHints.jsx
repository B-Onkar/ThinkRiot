import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, AlertCircle } from 'lucide-react';

/**
 * Type: 'banner' (Before), 'hint' (During)
 */
const MetricHints = ({ type, message }) => {
  if (type === 'banner') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full bg-aqua/10 border-b border-aqua/20 py-2 px-4 flex items-center justify-center gap-3"
      >
        <Lightbulb size={14} className="text-aqua" />
        <p className="text-[11px] font-bold uppercase tracking-widest text-aqua/80">
          Tip: {message || "Use facts, stay consistent, and avoid emotional arguments"}
        </p>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      {message && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="fixed bottom-32 right-8 z-30 bg-[#0a0a0a] border border-red-500/30 p-4 rounded-2xl shadow-2xl flex items-center gap-3 max-w-xs"
        >
          <div className="bg-red-500/20 p-2 rounded-lg">
            <AlertCircle size={18} className="text-red-400" />
          </div>
          <p className="text-xs text-gray-300 font-medium">
            <span className="text-red-400 font-bold block mb-0.5 uppercase tracking-tighter">Live Alert</span>
            {message}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MetricHints;
