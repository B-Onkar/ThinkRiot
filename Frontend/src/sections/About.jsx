import { useRef } from "react";
import Card from "../components/Card";
import { Globe } from "../components/globe";
import CopyEmailButton from "../components/CopyEmailButton";
import { Frameworks } from "../components/Frameworks";

const About = () => {
  const grid2Container = useRef();
  return (
    <section className="c-space section-spacing" id="about">
      <h2 className="text-heading">About Project</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:auto-rows-[18rem] mt-12">
        {/* Grid 1 */}
        <div className="flex items-end grid-default-color grid-1">
          <img
            src="assets/coding-pov.png"
            className="absolute scale-[1.75] -right-[5rem] -top-[1rem] md:scale-[3] md:left-50 md:inset-y-10 lg:scale-[2.5]"
          />
          <div className="z-10">
            <p className="headtext">Real-Time Debate</p>
            <p className="subtext">
              ThinkRiot is a cutting-edge human vs AI debate platform. Leveraging GSAP, Three.js, and advanced Speech-to-Text models, we provide an immersive arena where your arguments are transcribed and countered in real-time. Test your wit against the world's most sophisticated AI debaters.
            </p>
          </div>
          <div className="absolute inset-x-0 pointer-evets-none -bottom-4 h-1/2 sm:h-1/3 bg-gradient-to-t from-indigo" />
        </div>
        {/* Grid 3 */}
        <div className="grid-black-color grid-2" style={{ height: 592 }}>
          <div className="z-10 w-[50%]">
            <p className="headtext">Global Arena</p>
            <p className="subtext">
              Debate anyone, anytime, anywhere in the world. Our decentralized infrastructure ensures lightning-fast response times for a seamless verbal sparring experience.
            </p>
          </div>
          <figure className="absolute scale-150 left-[30%] top-[30%]">
            <Globe />
          </figure>
        </div>
        {/* Grid 5 */}
        <div className="grid-default-color grid-5 relative" style={{ width: 1160 }}>
          <div className="z-10 w-[50%]">
            <p className="headText">Powered By</p>
            <p className="subtext">
              Built with a state-of-the-art stack: Whisper AI for transcription, GPT-4o for nuanced debating, and React + Three.js for a stunning, responsive frontend experience.
            </p>
          </div>
          <div className="absolute inset-y-0 md:inset-y-9 w-full h-full start-[50%] md:scale-125">
            <Frameworks />
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
