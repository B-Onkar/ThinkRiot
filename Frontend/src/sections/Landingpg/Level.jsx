import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {LockKeyhole} from 'lucide-react'
const rankings = Array.from({ length: 100 }, (_, i) => ({
  rank: i + 1,
  name: `Player ${i + 1}`,
  score: Math.floor(Math.random() * 1000) + 500,
  avatar: `https://api.dicebear.com/7.x/lorelei/svg?seed=${i}`,
}));

const Level = () => {
  const sectionRef = useRef(null);
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const topPlayers = rankings.slice(0, 3);
  // Reorder for podium display: index 1 (2nd), index 0 (1st), index 2 (3rd)
  const podiumPlayers = [topPlayers[1], topPlayers[0], topPlayers[2]];

  const handleUnlock = () => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setIsLoggedIn(true)
      });

      tl.to(overlayRef.current, {
        opacity: 0,
        scale: 0.9,
        duration: 0.5,
        ease: 'power2.inOut'
      })
        .to(contentRef.current, {
          filter: 'blur(0px)',
          duration: 0.8,
          ease: 'power2.inOut'
        }, '-=0.3');
    }, sectionRef);
  };

  useEffect(() => {
    if (!isLoggedIn) return;

    const ctx = gsap.context(() => {
      gsap.from('.podium-item', {
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power4.out',
      });
      gsap.from('.leaderboard-item', {
        x: -20,
        opacity: 0,
        duration: 0.8,
        stagger: 0.05,
        scrollTrigger: {
          trigger: '.leaderboard-container',
          start: 'top 80%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isLoggedIn]);

  return (
    <section className="c-space section-spacing pb-20" id="level" ref={sectionRef}>
      <h2 className="text-heading mb-10 text-center lg:text-left">Rankings & Progression</h2>

      <div className="relative min-h-[600px]">
        {/* Content Wrapper */}
        <div
          ref={contentRef}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-10 transition-all duration-500 ${!isLoggedIn ? 'blur-md pointer-events-none select-none' : ''}`}
        >
          {/* Podium Section */}
          <div className="lg:col-span-8 flex flex-col gap-10">
            <div className="grid grid-cols-3 items-end gap-4 h-80 bg-white/5 rounded-3xl p-6 border border-white/10 relative overflow-hidden">
              {/* Background glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-royal/20 blur-[100px] rounded-full" />

              {podiumPlayers.map((player, idx) => {
                const isFirst = player.rank === 1;
                const height = isFirst ? 'h-full' : idx === 0 ? 'h-3/4' : 'h-2/3';
                const bgColor = isFirst ? 'bg-gradient-to-t from-royal/40 to-royal/10' : 'bg-white/5';
                const rankColor = isFirst ? 'text-sand' : idx === 0 ? 'text-gray-300' : 'text-orange';

                return (
                  <div key={player.rank} className={`podium-item flex flex-col items-center justify-end ${height} rounded-2xl ${bgColor} border border-white/10 p-4 transition-transform hover:scale-105 duration-300`}>
                    <div className="relative mb-2">
                      <img src={player.avatar} alt={player.name} className={`w-12 h-12 md:w-16 md:h-16 rounded-full border-2 ${isFirst ? 'border-sand' : 'border-white/20'}`} />
                      <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isFirst ? 'bg-sand text-black' : 'bg-white/20 text-white'}`}>
                        {player.rank}
                      </div>
                    </div>
                    <span className="text-sm md:text-base font-semibold truncate w-full text-center">{player.name}</span>
                    <span className={`text-xs md:text-sm font-bold ${rankColor}`}>{player.score} XP</span>
                  </div>
                );
              })}
            </div>

            {/* User Stats Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gradient-to-br from-storm to-indigo p-8 rounded-3xl border border-white/10 shadow-2xl">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <img src="https://api.dicebear.com/7.x/lorelei/svg?seed=Felix" alt="User" className="w-20 h-20 rounded-2xl border-4 border-royal/30" />
                  <div className="absolute -bottom-2 -right-2 bg-royal px-3 py-1 rounded-full text-xs font-bold">LVL 42</div>
                </div>
                <div className="flex flex-col">
                  <h3 className="text-2xl font-bold">Dhirendra</h3>
                  <p className="text-white/60 text-sm">ThinkRiot Challenger</p>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-4">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-medium text-white/60">Level Progress</span>
                  <span className="text-sm font-bold">75%</span>
                </div>
                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-royal w-3/4 shadow-[0_0_15px_rgba(92,51,204,0.5)]" />
                </div>
                <div className="flex justify-between mt-2">
                  <div className="text-center">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Streak</p>
                    <p className="text-lg font-bold text-coral">🔥 12 Days</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Badges</p>
                    <p className="text-lg font-bold text-mint">⭐ 8 Earned</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Global Rank</p>
                    <p className="text-lg font-bold text-aqua">#1,420</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Leaderboard Section */}
          <div className="lg:col-span-4 flex flex-col h-[600px] leaderboard-container">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col h-full">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="w-2 h-8 bg-royal rounded-full" />
                Leaderboard
              </h3>

              <div className="flex flex-col gap-3 overflow-y-auto no-scrollbar pr-2">
                {rankings.map((item) => (
                  <div
                    key={item.rank}
                    className="leaderboard-item group p-4 flex justify-between items-center bg-white/5 hover:bg-white/10 rounded-2xl border border-transparent hover:border-white/10 transition-all duration-300"
                  >
                    <div className="flex items-center gap-4">
                      <span className={`w-8 text-center font-bold ${item.rank <= 3 ? 'text-royal' : 'text-white/40'}`}>
                        {item.rank}
                      </span>
                      <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-lg" />
                      <span className="font-medium group-hover:text-royal transition-colors">{item.name}</span>
                    </div>
                    <span className="font-mono text-white/60">{item.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Protected Overlay */}
        {!isLoggedIn && (
          <div
            ref={overlayRef}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-primary/20 backdrop-blur-[2px] rounded-3xl border border-white/5"
          >
            <div className="bg-navy/80 p-10 rounded-3xl border border-white/10 shadow-2xl flex flex-col items-center gap-6 max-w-sm text-center">
              <div className="w-16 h-16 bg-royal/20 rounded-full flex items-center justify-center">
                <span className="text-3xl"><LockKeyhole/></span>
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">Unlock Rankings</h3>
                <p className="text-white/60 text-sm">Log in to view the global leaderboard and your personal progression.</p>
              </div>
              <button
                onClick={handleUnlock}
                className="bg-royal hover:bg-royal/80 text-white px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 shadow-lg shadow-royal/30"
              >
                Login to View
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Level
