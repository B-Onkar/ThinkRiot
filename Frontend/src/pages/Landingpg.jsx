import Navbar from "../routes/Landingpg/Navbar";
import Hero from "../routes/Landingpg/Hero";
import Level from "../routes/Landingpg/Level";
import About from "../routes/Landingpg/About";
import Working from "../routes/Landingpg/Working";
import Projects from "../routes/Landingpg/Projects";
import Testimonial from "../routes/Landingpg/Testimonial";
import Contact from "../routes/Landingpg/Contact";
import Footer from "../routes/Landingpg/Footer";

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