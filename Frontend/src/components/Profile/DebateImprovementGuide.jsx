import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Target, Zap, Brain, MessageSquare, AlertTriangle, Lightbulb, Info } from 'lucide-react';

const DebateImprovementGuide = ({ scores }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  // Sample data if none provided
  const data = scores || {
    logic: 85,
    evidence: 35,
    consistency: 70,
    persuasiveness: 60,
    emotional_control: 90,
    fallacies: 2
  };

  const metrics = [
    { key: 'logic', label: 'Logic', icon: Brain, color: 'text-blue-400', weight: '30%', tip: "Make clear arguments (claim → reason → conclusion)" },
    { key: 'evidence', label: 'Evidence', icon: ShieldCheck, color: 'text-green-400', weight: '25%', tip: "Support claims with facts, examples, or real-world cases" },
    { key: 'consistency', label: 'Consistency', icon: Target, color: 'text-purple-400', weight: '15%', tip: "Avoid contradicting your earlier statements" },
    { key: 'persuasiveness', label: 'Persuasiveness', icon: MessageSquare, color: 'text-orange-400', weight: '20%', tip: "Use confident language and challenge opponent arguments" },
    { key: 'emotional_control', label: 'Emotional Control', icon: Zap, color: 'text-yellow-400', weight: '10%', tip: "Stay calm and avoid personal attacks" },
    { key: 'fallacies', label: 'Fallacies', icon: AlertTriangle, color: 'text-red-400', weight: 'Penalty', tip: "Avoid overgeneralization and ad hominem attacks" },
  ];

  // Find lowest score
  const getLowestMetric = () => {
    let lowest = metrics[0];
    let minScore = data[metrics[0].key];
    
    metrics.forEach(m => {
      if (data[m.key] < minScore) {
        minScore = data[m.key];
        lowest = m;
      }
    });
    return lowest;
  };

  const lowestMetric = getLowestMetric();

  const getBarColor = (score) => {
    if (score < 40) return 'bg-red-500';
    if (score < 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="w-full">
      <div className="bg-[#111] border border-white/10 rounded-3xl p-8 shadow-xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">How to Increase Your Debate Score</h2>
            <p className="text-gray-500 text-sm">Actionable tips based on your performance metrics</p>
          </div>
          <button 
            onClick={() => setIsPopupOpen(true)}
            className="px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all text-sm font-medium flex items-center gap-2"
          >
            Read Full Guide
          </button>
        </div>

        {/* Personalized Insight */}
        <div className="mb-10 p-6 bg-aqua/5 border border-aqua/20 rounded-2xl flex items-start gap-4">
          <div className="bg-aqua/20 p-3 rounded-xl">
            <Lightbulb className="text-aqua" size={24} />
          </div>
          <div>
            <h4 className="text-white font-bold mb-1">Primary Improvement Focus: {lowestMetric.label}</h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              💡 {lowestMetric.tip.split('.')[0]}. Focus on {lowestMetric.label.toLowerCase()} to boost your overall ranking.
              {data[lowestMetric.key] < 40 && ` Your current ${lowestMetric.label.toLowerCase()} score is significantly low.`}
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {metrics.map((m) => (
            <div key={m.key} className={`p-5 rounded-2xl border transition-all ${lowestMetric.key === m.key ? 'bg-white/5 border-aqua/30 ring-1 ring-aqua/20' : 'bg-[#0a0a0a] border-white/5'}`}>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-3">
                  <m.icon className={m.color} size={18} />
                  <span className="text-sm font-bold text-gray-300">{m.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-gray-500">{data[m.key]}{m.key !== 'fallacies' ? '%' : ''}</span>
                  <Info size={14} className="text-gray-700 cursor-help" />
                </div>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${m.key === 'fallacies' ? (data[m.key] * 10) : data[m.key]}%` }}
                  className={`h-full ${getBarColor(data[m.key])}`}
                />
              </div>
              {lowestMetric.key === m.key && (
                <p className="mt-3 text-[11px] text-aqua/80 font-medium">✨ Target Area</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Guide Popup */}
      <AnimatePresence>
        {isPopupOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPopupOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10 max-h-[80vh] overflow-y-auto scrollbar-hide">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Mastering the Arena</h2>
                    <p className="text-gray-500">The ultimate guide to peak performance</p>
                  </div>
                  <button 
                    onClick={() => setIsPopupOpen(false)}
                    className="p-3 hover:bg-white/5 rounded-full transition-colors"
                  >
                    <span className="material-symbols-outlined text-gray-400">close</span>
                  </button>
                </div>

                <div className="space-y-8">
                  {metrics.map((m) => (
                    <div key={m.key} className="flex gap-6">
                      <div className={`p-4 rounded-2xl bg-white/5 h-fit border border-white/10`}>
                        <m.icon className={m.color} size={28} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-xl font-bold text-white">{m.label}</h4>
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-md border border-white/10">Weight: {m.weight}</span>
                        </div>
                        <p className="text-gray-400 leading-relaxed mb-3">
                          {m.tip}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {m.key === 'logic' && ['Structured Claims', 'Evidence Linkage', 'Non-contradiction'].map(tag => <Tag key={tag}>{tag}</Tag>)}
                          {m.key === 'evidence' && ['Real-world examples', 'Statistics', 'Historical Facts'].map(tag => <Tag key={tag}>{tag}</Tag>)}
                          {m.key === 'fallacies' && ['No Ad Hominem', 'No Strawman', 'No Slippery Slope'].map(tag => <Tag key={tag}>{tag}</Tag>)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => setIsPopupOpen(false)}
                  className="mt-12 w-full py-5 bg-white text-black font-bold rounded-2xl hover:bg-aqua transition-all"
                >
                  Got it, I'm Ready
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Tag = ({ children }) => (
  <span className="text-[9px] text-gray-500 uppercase tracking-wider bg-white/5 px-2 py-1 rounded-lg border border-white/5">{children}</span>
);

export default DebateImprovementGuide;
