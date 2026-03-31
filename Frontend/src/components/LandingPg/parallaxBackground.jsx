import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Scene from "./Scene";

const ParallaxBackground = () => {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { damping: 50 });
  const mountain3Y = useTransform(x, [0, 0.5], ["0%", "70%"]);
  const planetsX = useTransform(x, [0, 0.5], ["0%", "-20%"]);
  const mountain2Y = useTransform(x, [0, 0.5], ["0%", "30%"]);
  const mountain1Y = useTransform(x, [0, 0.5], ["0%", "0%"]);

  return (
    <section className="absolute inset-0 bg-black/40">
      <div className="relative h-screen overflow-y-hidden">
        {/* Background Sky */}
        <div
          className="absolute inset-0 w-full h-screen"
          style={{
            backgroundImage: "url(/assets/concept1-1.jpeg)",
            backgroundPosition: "bottom",
            backgroundSize: "cover",
          }}
        />
        <Scene />
        {/* Mountain Layer 3 */}

        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: "url(/assets/mountain-3.png)",
            backgroundPosition: "bottom",
            backgroundSize: "cover",
            y: mountain3Y,
          }}
          />
        {/* Planets (Hidden or No Image) */}
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: "none",
            backgroundPosition: "bottom",
            backgroundSize: "cover",
            x: planetsX,
          }}
          />
        {/* Mountain Layer 2 */}
        <motion.div
          className="absolute inset-0"
          style={{
          backgroundImage: "url(/assets/mountain-2.png)",
            backgroundPosition: "bottom",
            backgroundSize: "cover",
            y: mountain2Y,
          }}
        />
        {/* Mountaine Layer 1 */}
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: "url(/assets/mountain-1.png)",
            backgroundPosition: "bottom",
            backgroundSize: "cover",
            y: mountain1Y,
          }}
        />
      </div>
    </section>
  );
};

export default ParallaxBackground;
