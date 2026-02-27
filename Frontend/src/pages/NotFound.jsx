import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, Home, Zap } from "lucide-react";

gsap.registerPlugin(useGSAP);

const NotFound = () => {
  const [countdown, setCountdown] = useState(15);
  const navigate = useNavigate();
  const containerRef = useRef();
  const mouseRef = useRef({ x: 0, y: 0 });

  useGSAP(() => {
    // Advanced mouse tracking for 3D parallax
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const xPos = (clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const yPos = (clientY / window.innerHeight - 0.5) * 2;

      mouseRef.current = { x: xPos, y: yPos };

      gsap.to(".parallax-layer-1", {
        x: xPos * 30,
        y: yPos * 30,
        rotationY: xPos * 15,
        rotationX: -yPos * 15,
        ease: "power2.out",
        duration: 1
      });

      gsap.to(".parallax-layer-2", {
        x: xPos * -50,
        y: yPos * -50,
        rotationY: xPos * -25,
        rotationX: yPos * 25,
        ease: "power3.out",
        duration: 1.5
      });

      gsap.to(".parallax-text", {
        x: xPos * 15,
        y: yPos * 15,
        ease: "power1.out",
        duration: 0.8
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Number Scramble effect for 404
    const numberElement = document.querySelector(".glitch-text");
    if (numberElement) {
      const originalText = "404";
      let iteration = 0;

      const scrambleInterval = setInterval(() => {
        numberElement.innerText = originalText.split("").map((letter, index) => {
          if (index < iteration) {
            return originalText[index];
          }
          return Math.floor(Math.random() * 10);
        }).join("");

        if (iteration >= originalText.length) {
          clearInterval(scrambleInterval);
        }
        iteration += 1 / 15; // Slow down the scramble slightly
      }, 40);
    }

    // Floating background elements
    gsap.utils.toArray(".orbit-circle").forEach((circle, i) => {
      gsap.to(circle, {
        rotation: 360,
        transformOrigin: "center center",
        duration: 25 + i * 10,
        repeat: -1,
        ease: "none",
        yoyo: i % 2 === 0
      });
    });

    // Main entrance animations
    const tl = gsap.timeline();
    tl.from(".animate-in", {
      y: 60,
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: "power4.out",
    });

    // Subtitle continuous glow/breathe
    gsap.to(".breathe-glow", {
      opacity: 0.6,
      scale: 1.05,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, { scope: containerRef });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div
      ref={containerRef}
      style={{ perspective: "1200px" }}
      className="relative flex flex-col items-center justify-center min-h-screen bg-[#050505] text-white overflow-hidden"
    >
      {/* Background Matrix/Grid Line Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      {/* Floating Orbital Rings (Parallax Layer 2) */}
      <div className="parallax-layer-2 absolute inset-0 z-0 flex items-center justify-center pointer-events-none mix-blend-screen opacity-60">
        <div className="orbit-circle absolute w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] border border-white/10 rounded-full border-dashed"></div>
        <div className="orbit-circle absolute w-[500px] h-[500px] sm:w-[800px] sm:h-[800px] border border-indigo-500/20 rounded-full border-dotted"></div>
        <div className="orbit-circle absolute w-[700px] h-[700px] sm:w-[1100px] sm:h-[1100px] border border-purple-500/10 rounded-full"></div>

        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[150px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-indigo-900/10 rounded-full blur-[150px]"></div>
      </div>

      {/* Main Foreground Content (Parallax Layer 1) */}
      <div className="parallax-layer-1 z-10 flex flex-col items-center justify-center w-full max-w-5xl px-4 transform-gpu select-none">

        {/* Floating Top Icon */}
        <div className="animate-in relative mb-6 sm:mb-10 flex justify-center items-center">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-30 breathe-glow"></div>
          <div className="relative p-6 bg-white/5 border border-white/10 backdrop-blur-xl rounded-full shadow-[0_0_40px_rgba(79,70,229,0.15)]">
            <Zap className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-400" />
          </div>
        </div>

        {/* Massive Dynamic Number */}
        <div className="relative flex justify-center w-full">
          <h1 className="parallax-text glitch-text text-[130px] sm:text-[200px] md:text-[280px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-[#e2e8f0] to-[#475569] drop-shadow-[0_20px_50px_rgba(255,255,255,0.15)] will-change-transform z-10">
            404
          </h1>
          {/* Text Glow Base */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] h-[40%] bg-indigo-500/20 blur-[100px] -z-0 rounded-full"></div>
        </div>

        {/* Messaging */}
        <div className="animate-in space-y-6 text-center mt-2 sm:mt-6 z-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent pb-2">
            Signal Lost in Deep Space
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed font-medium px-4">
            The coordinates you provided don't exist in our universe. Your ship's navigation system is initiating an automatic re-route before the wormhole closes.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="animate-in flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full justify-center mt-12 z-10">
          <button
            onClick={() => navigate(-1)}
            className="group relative flex items-center gap-3 px-8 py-4 bg-transparent border border-white/20 hover:border-white/50 rounded-full transition-all duration-500 overflow-hidden w-full sm:w-auto justify-center"
          >
            <div className="absolute inset-0 bg-white/5 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500"></div>
            <ArrowLeft className="w-5 h-5 relative z-10 group-hover:-translate-x-1 transition-transform" />
            <span className="relative z-10 font-semibold tracking-wide text-white">Go Back</span>
          </button>

          <Link
            to="/"
            className="group relative flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all duration-500 overflow-hidden w-full sm:w-auto justify-center shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_50px_rgba(79,70,229,0.6)] hover:scale-105"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <Home className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform" />
            <span className="relative z-10 font-bold tracking-wide">Return Home</span>
          </Link>
        </div>

        {/* Scifi Auto-Redirect Module */}
        <div className="animate-in mt-16 sm:mt-20 flex flex-col items-center z-10">
          <div className="relative flex flex-col items-center justify-center">

            {/* Countdown Display Ring */}
            <div className="relative w-24 h-24 flex items-center justify-center drop-shadow-[0_0_15px_rgba(129,140,248,0.3)]">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="44"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="2"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="44"
                  fill="none"
                  stroke="url(#countdown-gradient)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="276"
                  strokeDashoffset={276 - (276 * countdown) / 5}
                  className="transition-all duration-1000 ease-linear"
                />
                <defs>
                  <linearGradient id="countdown-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#d8b4fe" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                  {countdown}
                </span>
              </div>

              <div className="absolute inset-[-10px] rounded-full border border-indigo-500/20 breathe-glow"></div>
            </div>

            {/* Redirection Status Text */}
            <div className="mt-6 flex items-center gap-3 bg-white/5 border border-white/10 px-5 py-2.5 rounded-full backdrop-blur-md">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse shadow-[0_0_10px_rgba(129,140,248,0.8)]"></div>
              <p className="text-[11px] sm:text-xs text-indigo-100/80 font-bold tracking-[0.25em] uppercase">
                Auto-Reroute Initiated
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default NotFound;