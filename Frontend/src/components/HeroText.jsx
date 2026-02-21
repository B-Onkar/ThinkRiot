import { FlipWords } from "./FlipWords";
import { motion } from "motion/react";

const HeroText = () => {
  const words = ["Debate", "Challenge", "Outsmart"];
  const variants = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0 },
  };
  return (
    <div className="z-10 mt-20 text-center md:mt-40 md:text-left rounded-3xl bg-clip-text">
      {/* Desktop View */}
      <div className="flex-col hidden md:flex c-space">

        <div className="flex flex-col items-start">
          <motion.p
            className="text-5xl font-medium text-neutral-300"
            variants={variants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 1.2 }}
          >
            Human vs AI <br /> Speech-to-Text
          </motion.p>
          <motion.div
            variants={variants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 1.5 }}
          >
            <FlipWords
              words={words}
              className="font-black text-white text-8xl"
            />
          </motion.div>
          <motion.p
            className="text-4xl font-medium text-neutral-300"
            variants={variants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 1.8 }}
          >
            Debate Arena
          </motion.p>
        </div>
      </div>
      <div className="md:flex hidden mt-60 ml-19 h-25 ">
        <motion.button
          className="w-75 backdrop-blur-xs bg-primary/40 border-2 cursor-pointer rounded-4xl text-xl"
          initial="hidden"
          animate="visible"
          variants={variants}
          transition={{ delay: 2.5 }}
        >
          Get Started
        </motion.button>
      </div>
      {/* Mobile View */}
      <div className="flex flex-col space-y-6 md:hidden">
        <div>
          <motion.p
            className="text-5xl font-black text-neutral-300"
            variants={variants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 1.2 }}
          >
            ThinkRiot
          </motion.p>
          <motion.div
            variants={variants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 1.5 }}
          >
            <FlipWords
              words={words}
              className="font-bold text-white text-7xl"
            />
          </motion.div>
          <motion.p
            className="text-4xl font-black text-neutral300"
            variants={variants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 1.8 }}
          >
            Debate Arena
          </motion.p>
        <motion.button
          className="w-65  mt-20 h-18 backdrop-blur-xs bg-primary/40 border-2 cursor-pointer rounded-4xl text-xl"
          initial="hidden"
          animate="visible"
          variants={variants}
          transition={{ delay: 2.5 }}
        >
          Get Started
        </motion.button>
      </div>
        </div>
      </div>
  );
};

export default HeroText;
