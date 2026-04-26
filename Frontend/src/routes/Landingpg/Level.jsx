import { useState, useEffect, useRef } from 'react';
import { BASE_URL } from '../../config';
import { LockKeyhole, ShieldCheck, Flame, Medal, Target, Sparkles, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const ScrollingName = ({ name }) => {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [scrollAmount, setScrollAmount] = useState(0);

  useEffect(() => {
    if (containerRef.current && textRef.current) {
      const overflow = textRef.current.scrollWidth - containerRef.current.offsetWidth;
      if (overflow > 0) {
        setShouldScroll(true);
        setScrollAmount(overflow);
      } else {
        setShouldScroll(false);
        setScrollAmount(0);
      }
    }
  }, [name]);
  
  return (
    <div ref={containerRef} className="w-[100px] sm:w-[150px] overflow-hidden relative group/scroll">
      <motion.div
        ref={textRef}
        className="whitespace-nowrap font-semibold text-white/90 group-hover/scroll:text-white transition-colors text-sm sm:text-base inline-block"
        initial={{ x: 0 }}
        animate={shouldScroll ? {
          x: [0, -(scrollAmount + 10), 0], // Scroll just past the edge
        } : {}}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: Math.random() * 2
        }}
        style={{ width: 'max-content' }}
      >
        {name}
      </motion.div>
      {/* Gradient masks for smooth edges - only if name overflows */}
      {shouldScroll && (
        <>
          <div className="absolute inset-y-0 left-0 w-4 z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-4 z-10 pointer-events-none" />
        </>
      )}
    </div>
  );
};

const Level = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [rankings, setRankings] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userStats, setUserStats] = useState({ debates: 0, avg_score: 0, win_streak: 0 });

  const fetchUserStats = async (userId) => {
    try {
      const res = await fetch(`${BASE_URL}/profile.php?action=stats&user_id=${userId}`);
      const data = await res.json();
      if (data.success) {
        setUserStats(data.stats);
      }
    } catch (e) {
      console.error('Failed to fetch user stats:', e);
    }
  };

  // Detect mobile for leaderboard optimization
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch leaderboard data and check auth
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setIsLoggedIn(true);
      setCurrentUser(user);
      fetchUserStats(user.id);
    }

    const fetchLeaderboard = async () => {
      try {
        const response = await fetch(`${BASE_URL}/leaderboard.php`);
        const data = await response.json();
        if (data.success) {
          // Map backend data to frontend format
          const mappedRankings = data.leaderboard.map((player, index) => ({
            name: player.username || player.name,
            score: player.exp,
            avatar: `https://api.dicebear.com/7.x/lorelei/svg?seed=${player.username}`,
            rank: index + 1,
            username: player.username
          }));
          setRankings(mappedRankings);
        }
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const handleUnlock = () => {
    const user = localStorage.getItem('user');
    if (user) {
      setIsLoggedIn(true);
    } else {
      navigate('/sign-in');
    }
  };

  const topPlayers = rankings.slice(0, 3);
  // Reorder for podium display: index 1 (2nd), index 0 (1st), index 2 (3rd)
  const podiumPlayers = [topPlayers[1], topPlayers[0], topPlayers[2]].filter(p => p !== undefined);

  // Calculate level based on exponential scale: Level 1 (100xp), each next level increases requirement by 10%
  const calculateLevelDetails = (totalExp) => {
    let level = 1;
    let expRemaining = totalExp;
    let reqForNext = 100;
    
    while (expRemaining >= reqForNext) {
      expRemaining -= reqForNext;
      level++;
      reqForNext = Math.floor(reqForNext * 1.1);
    }
    
    const progress = (expRemaining / reqForNext) * 100;
    
    let rankName = 'Newbie';
    if (level > 50) rankName = 'Grandmaster';
    else if (level > 30) rankName = 'Master';
    else if (level > 20) rankName = 'Expert';
    else if (level > 15) rankName = 'Advanced';
    else if (level > 10) rankName = 'Intermediate';
    else if (level > 5) rankName = 'Beginner';
    
    return { level, progress, expRemaining, reqForNext, rankName };
  };

  const userExp = currentUser?.exp || 0;
  const levelData = calculateLevelDetails(userExp);
  const userLevel = levelData.level;
  const levelProgress = levelData.progress;
  const nextLevelExp = levelData.reqForNext;
  const currentExpInLevel = Math.floor(levelData.expRemaining);
  const rankTitle = levelData.rankName;
  
  const userRank = rankings.find(r => r.username === currentUser?.username)?.rank || '99+';

  // Celebration state
  const [showLevelUp, setShowLevelUp] = useState(false);
  useEffect(() => {
    if (userLevel > 1) {
      const lastSeenLevel = localStorage.getItem('last_seen_level');
      if (lastSeenLevel && parseInt(lastSeenLevel) < userLevel) {
        setShowLevelUp(true);
        setTimeout(() => setShowLevelUp(false), 5000);
      }
      localStorage.setItem('last_seen_level', userLevel.toString());
    }
  }, [userLevel]);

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
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.3, 0.1],
          x: [0, 50, 0],
          y: [0, 30, 0]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-0 right-1/4 w-96 h-96 bg-aqua/20 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.05, 0.2, 0.05],
          x: [0, -50, 0],
          y: [0, 30, 0]
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-0 left-1/4 w-96 h-96 bg-aqua/10 rounded-full blur-[120px] pointer-events-none"
      />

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
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -5, boxShadow: "0 0 30px rgba(51,194,204,0.2)" }}
              className="bg-aqua/10 rounded-2xl p-6 sm:p-8 relative overflow-hidden group border border-aqua/20 backdrop-blur-md transition-all duration-300"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-[60px] pointer-events-none" />

              {/* Level Up Celebration Overlay */}
              <AnimatePresence>
                {showLevelUp && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="absolute inset-0 z-20 flex items-center justify-center bg-aqua/20 backdrop-blur-sm"
                  >
                    <div className="text-center">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="inline-block"
                      >
                        <Sparkles className="w-16 h-16 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
                      </motion.div>
                      <h4 className="text-4xl font-black text-white mt-4 drop-shadow-lg tracking-tighter uppercase italic">
                        Level Up!
                      </h4>
                      <p className="text-white/80 font-bold tracking-widest text-xs mt-2 uppercase">
                        New Rank: {rankTitle}
                      </p>
                    </div>
                    
                    {/* Confetti particles */}
                    {[...Array(12)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 1 }}
                        animate={{ 
                          x: (Math.random() - 0.5) * 400, 
                          y: (Math.random() - 0.5) * 400,
                          opacity: 0,
                          rotate: Math.random() * 360
                        }}
                        transition={{ duration: 2, delay: i * 0.1, repeat: Infinity }}
                        className="absolute w-2 h-2 bg-aqua rounded-sm"
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
                <div className="relative">
                  <div className="w-24 h-24 rounded-2xl border-4 border-aqua/30 overflow-hidden shadow-[0_0_30px_rgba(51,194,204,0.15)]">
                    <img src={`https://api.dicebear.com/7.x/lorelei/svg?seed=${currentUser?.username || 'Felix'}`} alt="User" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -bottom-3 -right-3 bg-aqua px-4 py-1.5 rounded-full text-xs font-black text-black shadow-lg border border-aqua/20">LVL {userLevel}</div>
                </div>
                <div className="flex flex-col text-center sm:text-left flex-1">
                  <h3 className="text-3xl font-bold flex items-center justify-center sm:justify-start gap-2 text-white">
                    {currentUser?.username || 'User'}
                    <Sparkles className="w-5 h-5 text-aqua" />
                  </h3>
                  <p className="text-white/80 text-sm mt-1">{rankTitle}</p>

                  <div className="mt-4 w-full">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-xs font-medium text-white/70 tracking-wider uppercase">Level Progress</span>
                      <span className="text-xs font-bold text-white">{currentExpInLevel.toLocaleString()} / {nextLevelExp.toLocaleString()} XP</span>
                    </div>
                    <div className="w-full h-2.5 bg-black/30 rounded-full overflow-hidden border border-white/10 relative">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: isLoggedIn ? `${levelProgress}%` : 0 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="h-full bg-aqua shadow-[0_0_15px_rgba(51,194,204,0.5)] relative overflow-hidden"
                      >
                        {/* Progress bar shimmer */}
                        <motion.div
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        />
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-8 pt-6 border-t border-white/10 relative z-10">
                <div className="flex flex-col items-center justify-center bg-black/20 rounded-2xl p-4 border border-white/5 hover:bg-black/30 hover:border-aqua/30 transition-all duration-300 group/streak">
                  <Flame className="w-6 h-6 text-aqua mb-2 drop-shadow-[0_0_8px_rgba(51,194,204,0.5)] animate-[burn_2s_infinite_ease-in-out]" />
                  <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">Win Streak</p>
                  <p className="text-lg font-bold text-white mt-1">{userStats.win_streak} Wins</p>
                </div>
                <div className="flex flex-col items-center justify-center bg-black/20 rounded-2xl p-4 border border-white/5 hover:bg-black/30 hover:border-aqua/30 transition-all duration-300">
                  <Medal className="w-6 h-6 text-aqua mb-2 drop-shadow-[0_0_8px_rgba(51,194,204,0.5)]" />
                  <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">Debates</p>
                  <p className="text-lg font-bold text-white mt-1">{userStats.debates}</p>
                </div>
                <div className="flex flex-col items-center justify-center bg-black/20 rounded-2xl p-4 border border-white/5 hover:bg-black/30 hover:border-aqua/30 transition-all duration-300">
                  <Target className="w-6 h-6 text-aqua mb-2 drop-shadow-[0_0_8px_rgba(51,194,204,0.5)]" />
                  <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">Avg Score</p>
                  <p className="text-lg font-bold text-white mt-1">{userStats.avg_score}</p>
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

              <div className="flex flex-col gap-3 overflow-y-auto pt-5 pr-2 relative z-10 flex-1">
                {isLoggedIn && (isMobile ? rankings.slice(0, 10) : rankings).map((item, index) => {
                  const isFirst = item.rank === 1;
                  const isSecond = item.rank === 2;
                  const isThird = item.rank === 3;

                  let specialStyles = "bg-aqua/5 border-aqua/10 hover:border-aqua/30";
                  let rankColor = "text-neutral-500";
                  let glowStyle = "";

                  if (isFirst) {
                    specialStyles = "bg-yellow-500/10 border-yellow-500/30 hover:border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.1)]";
                    rankColor = "text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.6)]";
                  } else if (isSecond) {
                    specialStyles = "bg-slate-300/10 border-slate-300/30 hover:border-slate-300/50 shadow-[0_0_15px_rgba(203,213,225,0.1)]";
                    rankColor = "text-slate-300 drop-shadow-[0_0_8px_rgba(203,213,225,0.6)]";
                  } else if (isThird) {
                    specialStyles = "bg-orange-400/10 border-orange-400/30 hover:border-orange-400/50 shadow-[0_0_15px_rgba(251,146,60,0.1)]";
                    rankColor = "text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.6)]";
                  }

                  return (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(index * 0.02, 0.5) }}
                      key={item.rank}
                      className={`group p-3 sm:p-4 flex justify-between items-center rounded-xl border transition-all duration-300 cursor-pointer ${specialStyles}`}
                    >
                      <div className="flex items-center gap-4">
                        <span className={`w-6 text-center text-sm font-black ${rankColor}`}>
                          {item.rank}
                        </span>
                        <div className="relative">
                          <img src={item.avatar} alt={item.name} className={`w-10 h-10 rounded-lg object-cover ring-1 transition-all ${isFirst ? 'ring-yellow-500/50' : isSecond ? 'ring-slate-300/50' : isThird ? 'ring-orange-400/50' : 'ring-white/10 group-hover:ring-aqua/50'
                            }`} />
                          {isFirst && (
                            <motion.div
                              animate={{
                                y: [-12, -18, -12],
                                rotate: [0, 5, -5, 0],
                              }}
                              transition={{
                                duration: 2.5,
                                repeat: Infinity,
                                ease: "easeInOut"
                              }}
                              className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
                            >
                              <Crown className="w-5 h-16 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]" />
                            </motion.div>
                          )}
                        </div>
                        {/* <span className="font-semibold text-white/90 group-hover:text-white transition-colors text-sm sm:text-base">{item.name}</span> */}
                        <ScrollingName name={item.name} />
                      </div>
                      <span className={`font-mono text-xs sm:text-sm font-bold px-2 py-1 rounded-md border ${isFirst ? 'text-yellow-500/80 bg-yellow-500/5 border-yellow-500/20' :
                        isSecond ? 'text-slate-300/80 bg-slate-300/5 border-slate-300/20' :
                          isThird ? 'text-orange-400/80 bg-orange-400/5 border-orange-400/20' :
                            'text-aqua/80 bg-aqua/5 border-aqua/10'
                        }`}>
                        {item.score} <span className="text-[10px] opacity-50">XP</span>
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              {/* User's own rank at the bottom */}
              {isLoggedIn && (
                <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
                  <div className="p-3 sm:p-4 flex justify-between items-center bg-aqua/20 rounded-xl border border-aqua/40 shadow-[0_0_15px_rgba(51,194,204,0.1)]">
                    <div className="flex items-center gap-4">
                      <span className="w-8 text-center text-xs font-black text-aqua">
                        {userRank}
                      </span>
                      <img src={`https://api.dicebear.com/7.x/lorelei/svg?seed=${currentUser?.username || 'Felix'}`} alt="You" className="w-10 h-10 rounded-lg object-cover ring-2 ring-aqua" />
                      <ScrollingName name="You" />
                    </div>
                    <span className="font-mono text-xs sm:text-sm font-bold text-white bg-aqua/30 px-2 py-1 rounded-md border border-aqua/20">
                      {userExp.toLocaleString()} <span className="text-[10px] text-white/50">XP</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Protection Overlay */}
        <AnimatePresence>
          {!isLoggedIn && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-md rounded-3xl cursor-pointer group"
              onClick={handleUnlock}
            >
              <div className="flex flex-col items-center gap-4 text-center p-8">
                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                  <LockKeyhole className="w-8 h-8 text-aqua" />
                </div>
                <p className="text-white/60 text-sm font-medium tracking-wide uppercase">
                  Login to unlock leaderboard features
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Level;