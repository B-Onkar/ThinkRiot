  import { useState, useEffect } from 'react';
  import { LockKeyhole, ShieldCheck, Flame, Medal, Target, Sparkles } from 'lucide-react';
  import { motion, AnimatePresence } from 'framer-motion';
  import { useNavigate } from 'react-router-dom';

  const rankings = Array.from({ length: 99 }, (_, i) => ({
    rank: i + 1,
    name: `Player ${i + 1}`,
    score: Math.floor(Math.random() * 1000) + 500,
    avatar: `https://api.dicebear.com/7.x/lorelei/svg?seed=${i}`,
  }));

  const Level = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Check actual auth state from localStorage
    useEffect(() => {
      const user = localStorage.getItem('user');
      if (user) {
        setIsLoggedIn(true);
      }
    }, []);

    const topPlayers = rankings.slice(0, 3);
    // Reorder for podium display: index 1 (2nd), index 0 (1st), index 2 (3rd)
    const podiumPlayers = [topPlayers[1], topPlayers[0], topPlayers[2]];

    const handleUnlock = () => {
      const user = localStorage.getItem('user');
      if (user) {
        setIsLoggedIn(true);
      } else {
        navigate('/sign-in');
      }
    };

    const containerVariants = {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };

    return (
      <section className="c-space section-spacing pb-20 relative" id="level">
        {/* Background ambient glows matching Hero/About */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-aqua/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-aqua/10 rounded-full blur-[120px] pointer-events-none" />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
          className="text-center lg:text-left mb-12"
        >
          <h2 className="text-heading flex items-center justify-center lg:justify-start gap-3">
            Rankings & Progression
          </h2>
          <p className="subtext mt-4 max-w-2xl mx-auto lg:mx-0">
            Climb the global leaderboard by outsmarting AI opponents. Earn experience, build your streak, and unlock exclusive debater badges.
          </p>
        </motion.div>

        <div className="relative min-h-[600px]">
          {/* Content Wrapper */}
          <motion.div
            initial={{ filter: 'blur(0px)' }}
            animate={{ filter: !isLoggedIn ? 'blur(8px)' : 'blur(0px)' }}
            transition={{ duration: 0.8 }}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 ${!isLoggedIn ? 'pointer-events-none select-none' : ''}`}
          >
            {/* Left Column: Podium + Stats */}
            <div className="lg:col-span-8 flex flex-col gap-8">
              {/* Podium */}
              <motion.div
                variants={itemVariants}
                className="h-80 grid-black-color p-6 sm:p-8 flex items-end justify-center gap-2 sm:gap-6 relative overflow-hidden backdrop-blur-md border border-white/10"
              >
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-navy/50 pointer-events-none" />

                {isLoggedIn && podiumPlayers.map((player) => {
                  const isFirst = player.rank === 1;
                  const isSecond = player.rank === 2;

                  const heightClass = isFirst ? 'h-[100%]' : isSecond ? 'h-[80%]' : 'h-[65%]';
                  const bgClass = 'bg-gradient-to-t from-aqua/20 to-aqua/5 border-aqua/30 shadow-[0_0_30px_rgba(51,194,204,0.15)]';

                  const rankColor = isFirst ? 'text-aqua' : isSecond ? 'text-neutral-300' : 'text-neutral-400';

                  return (
                    <motion.div
                      initial={{ y: 150, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 100, delay: player.rank * 0.15 }}
                      key={player.rank}
                      className={`flex flex-col items-center justify-end ${heightClass} w-1/3 rounded-2xl ${bgClass} border p-3 sm:p-5 relative group cursor-pointer hover:-translate-y-2 transition-transform duration-300`}
                    >
                      <div className="relative mb-2 group-hover:scale-110 transition-transform duration-300">
                        <img src={player.avatar} alt={player.name} className={`w-14 h-14 md:w-20 md:h-20 rounded-full border-2 ${isFirst ? 'border-aqua' : 'border-white/20'} object-cover`} />
                        <div className={`absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${isFirst ? 'bg-aqua text-black shadow-[0_0_15px_rgba(51,194,204,0.5)]' : 'bg-white/20 text-white backdrop-blur-sm'}`}>
                          #{player.rank}
                        </div>
                      </div>
                      <span className="text-sm md:text-lg font-bold truncate w-full text-center text-white">{player.name}</span>
                      <span className={`text-xs md:text-sm font-bold ${rankColor}  tracking-wider`}>{player.score} XP</span>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* User Stats Mini-Dashboard */}
              <motion.div variants={itemVariants} className="bg-aqua/10 rounded-2xl p-6 sm:p-8 relative overflow-hidden group border border-aqua/20 backdrop-blur-md">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-[60px] pointer-events-none" />

                <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-2xl border-4 border-aqua/30 overflow-hidden shadow-[0_0_30px_rgba(51,194,204,0.15)]">
                      <img src="https://api.dicebear.com/7.x/lorelei/svg?seed=Felix" alt="User" className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -bottom-3 -right-3 bg-aqua px-4 py-1.5 rounded-full text-xs font-black text-black shadow-lg border border-aqua/20">LVL 42</div>
                  </div>
                  <div className="flex flex-col text-center sm:text-left flex-1">
                    <h3 className="text-3xl font-bold flex items-center justify-center sm:justify-start gap-2 text-white">
                      Dhirendra
                      <Sparkles className="w-5 h-5 text-aqua" />
                    </h3>
                    <p className="text-white/80 text-sm mt-1">Master Debater</p>

                    <div className="mt-4 w-full">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-medium text-white/70 tracking-wider uppercase">Level Progress</span>
                        <span className="text-xs font-bold text-white">7,500 / 10,000 XP</span>
                      </div>
                      <div className="w-full h-2.5 bg-black/30 rounded-full overflow-hidden border border-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: isLoggedIn ? '75%' : 0 }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className="h-full bg-aqua shadow-[0_0_15px_rgba(51,194,204,0.5)]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-8 pt-6 border-t border-white/10 relative z-10">
                  <div className="flex flex-col items-center justify-center bg-black/20 rounded-2xl p-4 border border-white/5 hover:bg-black/30 hover:border-aqua/30 transition-all duration-300 group/streak">
                    <Flame className="w-6 h-6 text-aqua mb-2 drop-shadow-[0_0_8px_rgba(51,194,204,0.5)] animate-[burn_2s_infinite_ease-in-out]" />
                    <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">Streak</p>
                    <p className="text-lg font-bold text-white mt-1">12 Days</p>
                  </div>
                  <div className="flex flex-col items-center justify-center bg-black/20 rounded-2xl p-4 border border-white/5 hover:bg-black/30 hover:border-aqua/30 transition-all duration-300">
                    <Medal className="w-6 h-6 text-aqua mb-2 drop-shadow-[0_0_8px_rgba(51,194,204,0.5)]" />
                    <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">Badges</p>
                    <p className="text-lg font-bold text-white mt-1">8 Earned</p>
                  </div>
                  <div className="flex flex-col items-center justify-center bg-black/20 rounded-2xl p-4 border border-white/5 hover:bg-black/30 hover:border-aqua/30 transition-all duration-300">
                    <Target className="w-6 h-6 text-aqua mb-2 drop-shadow-[0_0_8px_rgba(51,194,204,0.5)]" />
                    <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">Win Rate</p>
                    <p className="text-lg font-bold text-white mt-1">68.4%</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Leaderboard Section */}
            <motion.div variants={itemVariants} className="lg:col-span-4 flex flex-col h-full h-[400px] lg:h-auto lg:min-h-[500px] lg:max-h-[700px] leaderboard-container">
              <div className="bg-aqua/10 rounded-2xl p-6 flex flex-col h-full border border-aqua/20 backdrop-blur-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-aqua/10 rounded-full blur-[40px] pointer-events-none" />

                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white">
                  Global Ranks
                </h3>

                <div className="flex flex-col gap-3 overflow-y-auto   pr-2 relative z-10 flex-1">
                  {isLoggedIn && rankings.map((item, index) => (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(index * 0.02, 0.5) }}
                      key={item.rank}
                      className="group p-3 sm:p-4 flex justify-between items-center bg-aqua/5 hover:bg-aqua/10 rounded-xl border border-aqua/10 hover:border-aqua/30 transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <span className={`w-6 text-center text-sm font-black ${item.rank <= 3 ? 'text-aqua drop-shadow-[0_0_5px_rgba(51,194,204,0.5)]' : 'text-neutral-500'}`}>
                          {item.rank}
                        </span>
                        <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-lg object-cover ring-1 ring-white/10 group-hover:ring-aqua/50 transition-all" />
                        <span className="font-semibold text-white/90 group-hover:text-white transition-colors text-sm sm:text-base">{item.name}</span>
                      </div>
                      <span className="font-mono text-xs sm:text-sm font-bold text-aqua/80 bg-aqua/5 px-2 py-1 rounded-md border border-aqua/10">{item.score} <span className="text-[10px] text-aqua/50">XP</span></span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Protection Overlay */}
          <AnimatePresence>
            {!isLoggedIn && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.05, filter: 'blur(20px)' }}
                transition={{ duration: 0.8, ease: "circOut" }}
                className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-xl rounded-3xl p-4 overflow-hidden"
              >
                {/* Animated background particles/glows for the overlay */}
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-aqua/20 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] animate-pulse delay-1000" />

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="bg-aqua/5 backdrop-blur-2xl p-10 sm:p-12 border border-aqua/20 shadow-[0_0_80px_rgba(51,194,204,0.15)] max-w-md w-full text-center relative overflow-hidden group rounded-[32px]"
                >
                  {/* Decorative corner glows */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-aqua/10 blur-3xl rounded-full" />
                  <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />

                  <div className="relative z-10">
                    <motion.div
                      animate={{
                        boxShadow: ["0 0 20px rgba(51,194,204,0.2)", "0 0 40px rgba(51,194,204,0.4)", "0 0 20px rgba(51,194,204,0.2)"]
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="w-28 h-28 mx-auto bg-black/60 border border-aqua/30 rounded-[2.5rem] flex items-center justify-center mb-8 relative"
                    >
                      <LockKeyhole className="w-12 h-12 text-aqua drop-shadow-[0_0_15px_rgba(51,194,204,0.6)]" />
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-aqua to-teal-500 rounded-full flex items-center justify-center border-2 border-black shadow-[0_0_20px_rgba(51,194,204,0.4)]"
                      >
                        <ShieldCheck className="w-6 h-6 text-black" />
                      </motion.div>
                    </motion.div>

                    <h3 className="text-4xl font-black mb-4 text-white tracking-tight uppercase italic">
                      Unlock <span className="text-aqua">Arena</span>
                    </h3>
                    <p className="text-neutral-400 text-sm mb-10 leading-relaxed font-medium">
                      Sign in to secure your entry, climb the ranks, and visualize your evolution in the global arena.
                    </p>

                    <button
                      onClick={handleUnlock}
                      className="relative w-full group/btn overflow-hidden rounded-2xl p-[1px] transition-all active:scale-95"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-aqua/50 via-white to-aqua/50 group-hover:via-white/80 transition-all duration-500" />
                      <div className="relative bg-aqua text-black py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(51,194,204,0.3)] group-hover/btn:shadow-[0_0_40px_rgba(51,194,204,0.5)] transition-all">
                        <span>ENTER ARENA</span>
                        <Sparkles className="w-6 h-6 animate-pulse" />

                        {/* Premium shimmer effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite]" />
                      </div>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    );
  };

  export default Level;
