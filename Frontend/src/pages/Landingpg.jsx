import Navbar from "../sections/Landingpg/Navbar";
import Hero from "../sections/Landingpg/Hero";
import About from "../sections/Landingpg/About";
import Projects from "../sections/Landingpg/Projects";
import Testimonial from "../sections/Landingpg/Testimonial";
import Contact from "../sections/Landingpg/Contact";
import Footer from '../sections/Landingpg/Footer';
import  Working from '../sections/Landingpg/Working';
import Level from '../sections/Landingpg/Level';
const Landingpg = () => {
  return (
    <div className="container mx-auto max-w-7xl">
      <Navbar />
      <Hero />
      <Level/>
      <About />
      <Working />
      <Projects />
      <Testimonial />
      <Contact />
      <Footer/>
    </div>
  );
}

export default Landingpg
