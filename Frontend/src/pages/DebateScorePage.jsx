import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, ArrowLeft, AlertTriangle, Flame, Target, Brain, MessageSquare, Heart, Shield, Sparkles } from 'lucide-react';

const ScoreBar = ({ label, userScore, aiScore, icon: Icon, weight }) => (
  <div className="mb-5">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-aqua/70" />
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">{label}</span>
      </div>
      <span className="text-[10px] text-gray-500 font-mono">×{weight}</span>
    </div>
    <div className="flex items-center gap-3">
      {/* User Score */}
      <span className="text-sm font-bold text-white w-8 text-right">{userScore}</span>
      <div className="flex-1 flex gap-1 h-3 rounded-full overflow-hidden bg-[#111] border border-[#1f1f1f]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${userScore}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
          className="h-full bg-gradient-to-r from-aqua/60 to-aqua rounded-l-full"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${aiScore}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
          className="h-full bg-gradient-to-r from-lavender to-lavender/60 rounded-r-full ml-auto"
          style={{ marginLeft: 'auto' }}
        />
      </div>
      {/* AI Score */}
      <span className="text-sm font-bold text-white w-8">{aiScore}</span>
    </div>
  </div>
);

const DebateScorePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { scores, topic, modelName } = location.state || {};

  if (!scores) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-light mb-4">No score data available</h2>
          <button
            onClick={() => navigate('/debate')}
            className="px-6 py-3 bg-white/5 border border-[#2a2a2a] rounded-2xl hover:bg-white/10 transition-colors text-sm"
          >
            Back to Debates
          </button>
        </div>
      </div>
    );
  }

  const userScores = scores.user;
  const aiScores = scores.ai;
  const winner = scores.winner;
  const feedback = scores.feedback;

  const isUserWinner = winner === 'user';
  const isTie = winner === 'tie';

  const categories = [
    { label: 'Logic', key: 'logic', weight: '0.30', icon: Brain },
    { label: 'Evidence', key: 'evidence', weight: '0.25', icon: Target },
    { label: 'Consistency', key: 'consistency', weight: '0.15', icon: Shield },
    { label: 'Persuasiveness', key: 'persuasiveness', weight: '0.20', icon: MessageSquare },
    { label: 'Emotional Control', key: 'emotional_control', weight: '0.10', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-aqua/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-lavender/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/debate')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-10 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Debates</span>
        </motion.button>

        {/* Winner Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-12"
        >
          <motion.div
            animate={{ rotate: [0, -5, 5, -5, 0] }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="inline-block mb-6"
          >
            <div className={`w-24 h-24 mx-auto rounded-[2rem] flex items-center justify-center border-2 ${
              isTie ? 'border-yellow-500/30 bg-yellow-500/10' : isUserWinner ? 'border-aqua/30 bg-aqua/10' : 'border-lavender/30 bg-lavender/10'
            }`}>
              <Trophy className={`w-12 h-12 ${
                isTie ? 'text-yellow-400' : isUserWinner ? 'text-aqua' : 'text-lavender'
              }`} />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl md:text-5xl font-black tracking-tight mb-3"
          >
            {isTie ? (
              <span className="text-yellow-400">It's a Tie!</span>
            ) : isUserWinner ? (
              <>
                <span className="text-aqua">You</span> Won!
              </>
            ) : (
              <>
                <span className="text-lavender">{modelName || 'AI'}</span> Won!
              </>
            )}
          </motion.h1>

          {/* Earned EXP Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, type: 'spring' }}
            className="flex flex-col items-center gap-2 mb-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-aqua/20 border border-aqua/30 rounded-full shadow-[0_0_15px_rgba(51,194,204,0.2)]">
              <Sparkles className="w-4 h-4 text-aqua" />
              <span className="text-sm font-bold text-white">+{userScores.earned_exp || 0} XP EARNED</span>
            </div>
            {userScores.streak_bonus > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="flex items-center gap-1.5 text-[10px] font-black text-aqua uppercase tracking-widest bg-aqua/5 px-3 py-1 rounded-full border border-aqua/10"
              >
                <Flame className="w-3 h-3" />
                Streak Bonus: +{userScores.streak_bonus} XP ({userScores.current_streak} Win Streak)
              </motion.div>
            )}
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-400 text-sm max-w-md mx-auto"
          >
            {topic}
          </motion.p>
        </motion.div>

        {/* Score Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4 mb-10"
        >
          {/* User Score Card */}
          <div className={`p-6 rounded-3xl border text-center relative overflow-hidden ${
            isUserWinner ? 'border-aqua/30 bg-aqua/5' : 'border-[#1f1f1f] bg-[#0a0a0a]'
          }`}>
            {isUserWinner && (
              <div className="absolute top-3 right-3">
                <span className="text-xs font-bold text-aqua bg-aqua/10 px-2 py-1 rounded-full border border-aqua/20">WINNER</span>
              </div>
            )}
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-2 font-bold">You</div>
            <div className={`text-5xl font-black ${isUserWinner ? 'text-aqua' : 'text-white'}`}>
              {userScores.total}
            </div>
            <div className="text-xs text-gray-500 mt-1">points</div>
            {userScores.fallacies > 0 && (
              <div className="flex items-center justify-center gap-1 mt-3 text-red-400/80 text-xs">
                <AlertTriangle className="w-3 h-3" />
                <span>{userScores.fallacies} fallac{userScores.fallacies > 1 ? 'ies' : 'y'} (−{userScores.fallacies * 2} pts)</span>
              </div>
            )}
          </div>

          {/* AI Score Card */}
          <div className={`p-6 rounded-3xl border text-center relative overflow-hidden ${
            !isUserWinner && !isTie ? 'border-lavender/30 bg-lavender/5' : 'border-[#1f1f1f] bg-[#0a0a0a]'
          }`}>
            {!isUserWinner && !isTie && (
              <div className="absolute top-3 right-3">
                <span className="text-xs font-bold text-lavender bg-lavender/10 px-2 py-1 rounded-full border border-lavender/20">WINNER</span>
              </div>
            )}
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-2 font-bold">{modelName || 'AI'}</div>
            <div className={`text-5xl font-black ${!isUserWinner && !isTie ? 'text-lavender' : 'text-white'}`}>
              {aiScores.total}
            </div>
            <div className="text-xs text-gray-500 mt-1">points</div>
            {aiScores.fallacies > 0 && (
              <div className="flex items-center justify-center gap-1 mt-3 text-red-400/80 text-xs">
                <AlertTriangle className="w-3 h-3" />
                <span>{aiScores.fallacies} fallac{aiScores.fallacies > 1 ? 'ies' : 'y'} (−{aiScores.fallacies * 2} pts)</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Detailed Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-3xl p-6 md:p-8 mb-8"
        >
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Flame className="w-5 h-5 text-aqua" />
            Score Breakdown
          </h3>

          {/* Legend */}
          <div className="flex items-center justify-between mb-6 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-aqua" />
              <span className="text-gray-400">You</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400">{modelName || 'AI'}</span>
              <div className="w-3 h-3 rounded-full bg-lavender" />
            </div>
          </div>

          {categories.map(cat => (
            <ScoreBar
              key={cat.key}
              label={cat.label}
              userScore={userScores[cat.key]}
              aiScore={aiScores[cat.key]}
              icon={cat.icon}
              weight={cat.weight}
            />
          ))}
        </motion.div>

        {/* Fallacy Details */}
        {(userScores.fallacy_list?.length > 0 || aiScores.fallacy_list?.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-red-500/5 border border-red-500/10 rounded-3xl p-6 md:p-8 mb-8"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5" />
              Fallacies Detected
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userScores.fallacy_list?.length > 0 && (
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-widest mb-2 font-bold">Your Fallacies</div>
                  <ul className="space-y-1">
                    {userScores.fallacy_list.map((f, i) => (
                      <li key={i} className="text-sm text-red-400/80 flex items-start gap-2">
                        <span className="text-red-500 mt-0.5">•</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {aiScores.fallacy_list?.length > 0 && (
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-widest mb-2 font-bold">AI Fallacies</div>
                  <ul className="space-y-1">
                    {aiScores.fallacy_list.map((f, i) => (
                      <li key={i} className="text-sm text-red-400/80 flex items-start gap-2">
                        <span className="text-red-500 mt-0.5">•</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Feedback */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-[#0a0a0a] border border-[#1f1f1f] rounded-3xl p-6 mb-8"
          >
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Judge's Feedback</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{feedback}</p>
          </motion.div>
        )}

        {/* Formula Reference */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-[10px] text-gray-600 font-mono mb-6"
        >
          Total = (Logic × 0.30) + (Evidence × 0.25) + (Consistency × 0.15) + (Persuasiveness × 0.20) + (Emotional&nbsp;Control × 0.10) − (Fallacies × 2)
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex gap-4 justify-center"
        >
          <button
            onClick={() => navigate('/debate')}
            className="px-8 py-3 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-colors shadow-lg"
          >
            New Debate
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-8 py-3 bg-white/5 border border-[#2a2a2a] text-gray-300 hover:text-white rounded-2xl hover:bg-white/10 transition-colors"
          >
            Home
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default DebateScorePage;
