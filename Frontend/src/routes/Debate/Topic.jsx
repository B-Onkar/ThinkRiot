import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Sparkles, Cpu, Globe, Scale, BookOpen, Atom, Globe2Icon, Kayak } from 'lucide-react';

const categories = [
  { id: 'trend', name: 'Trending', icon: <TrendingUp className="w-5 h-5" />, color: 'from-red-600/20 to-yellow-600/10 border-orange-500/30' },
  { id: 'tech', name: 'Technology & AI', icon: <Cpu className="w-5 h-5" />, color: 'from-blue-600/20 to-cyan-600/10 border-cyan-500/30' },
  { id: 'society', name: 'Society & Culture', icon: <Globe className="w-5 h-5" />, color: 'from-purple-600/20 to-pink-600/10 border-purple-500/30' },
  { id: 'ethics', name: 'Ethics & Morality', icon: <Scale className="w-5 h-5" />, color: 'from-amber-600/20 to-orange-600/10 border-amber-500/30' },
  { id: 'philosophy', name: 'Philosophy', icon: <BookOpen className="w-5 h-5" />, color: 'from-emerald-600/20 to-teal-600/10 border-emerald-500/30' },
  { id: 'science', name: 'Science', icon: <Atom className="w-5 h-5" />, color: 'from-indigo-600/20 to-blue-600/10 border-indigo-500/30' },
  { id: 'geopolitics', name: "Geography and Politics", icon: <Globe2Icon className='w-5 h-5' />, color: 'from-rose-600/20 to-red-600/10 border-rose-500/40' },
  { id: 'sports', name: 'Sports', icon: <Kayak className='w-5 h-5' />, color: 'from-sand-600/20 to-slate-600/20 border-sand-500/30' },
];
const predefinedTopics = {
  trend: [
    "Is the metaverse a revolutionary new frontier or just a passing fad?",
    "Will cryptocurrencies replace traditional money in the next decade?",
    "Is the rise of influencer culture ultimately harmful or empowering for society?",
  ],
  tech: [
    "Should artificial intelligence be granted legal rights?",
    "Is social media doing more harm than good to society?",
    "Will automation lead to a post-work utopia or mass unemployment?"
  ],
  society: [
    "Should universal basic income be implemented globally?",
    "Is globalization beneficial for developing nations?",
    "Does remote work decrease overall human connection and productivity?"
  ],
  ethics: [
    "Is it ethical to gene-edit human embryos for disease prevention?",
    "Should animal testing be completely banned in scientific research?",
    "Is utilitarianism a practical moral framework for modern society?"
  ],
  philosophy: [
    "Do humans truly have free will, or is it an illusion?",
    "Is objective truth attainable, or is everything subjective?",
    "Does the universe have an inherent purpose?"
  ],
  science: [
    "Should humanity focus on colonizing Mars or fixing Earth?",
    "Is string theory a physical reality or just mathematical elegance?",
    "Are we alone in the universe?"
  ],
  geopolitics: [
    "Which Tension causing petrolium expenses to increase",
    "Does remote work decrease overall human connection and productivity?"
  ],
  sports: [
    "genZ's are more incliend towards E-sports rather than a physical sports ",
    "X y z zy fydgydfybf"
  ]
};

const Topic = ({ selectedTopic, onSelectTopic }) => {
  const [activeCategory, setActiveCategory] = useState('trend');
  const [customTopic, setCustomTopic] = useState('');

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (customTopic.trim()) {
      onSelectTopic(customTopic.trim());
    }
  };

  return (
    <section className="c-space py-10 pt-24 scroll-m-0">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-heading text-white mb-4 flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8 text-aqua" />
            What shall we debate?
          </h1>
          <p className="subtext max-w-2xl mx-auto">
            Choose a thought-provoking subject from our curated categories below, or enter your own custom topic to challenge the AI.
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 ${activeCategory === category.id
                ? 'bg-white/10 border-white/40 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]'
                : 'bg-transparent border-white/10 text-neutral-400 hover:text-white hover:border-white/20'
                }`}
            >
              {category.icon}
              <span className="text-sm font-medium">{category.name}</span>
            </button>
          ))}
        </div>

        {/* Topics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {predefinedTopics[activeCategory].map((topic, index) => {
            const isSelected = selectedTopic === topic;
            const categoryColor = categories.find(c => c.id === activeCategory)?.color;

            return (
              <motion.div
                key={topic}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                onClick={() => onSelectTopic(topic)}
                className={`p-5 rounded-xl cursor-pointer transition-all duration-300 border bg-gradient-to-br backdrop-blur-sm flex items-center min-h-[100px] ${isSelected
                  ? `ring-2 ring-white scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.1)] ${categoryColor}`
                  : `border-white/5 hover:border-white/20 hover:-translate-y-1 bg-white/5 hover:${categoryColor}`
                  }`}
              >
                <div className="flex items-start gap-3 w-full">
                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-white animate-pulse' : 'bg-white/30'}`} />
                  <p className={`text-base leading-relaxed ${isSelected ? 'text-white font-medium' : 'text-neutral-300'}`}>
                    {topic}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Custom Input */}
        <div className="mt-8 relative max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-neutral-500 text-sm font-medium uppercase tracking-wider">OR</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          <form onSubmit={handleCustomSubmit} className="mt-6 relative">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Type your own debate topic here..."
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-neutral-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all text-lg pr-32"
            />
            <button
              type="submit"
              disabled={!customTopic.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-white text-black font-semibold rounded-xl hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Select
            </button>
          </form>
          {selectedTopic && customTopic && selectedTopic === customTopic && (
            <p className="text-green-400 text-sm mt-3 text-center animate-pulse">Custom topic selected!</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Topic;
