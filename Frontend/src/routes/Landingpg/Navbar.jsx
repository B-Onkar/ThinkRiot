import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";


function Navigation({ val }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const handleProtectedClick = (e, target) => {
    if (!user) {
      e.preventDefault();
      navigate('/sign-in');
    }
  };

  return (
    <ul className="nav-ul">
      <li className="nav-li">
        <a className="nav-link" href="/#home">
          Home
        </a>
      </li>
      <li className="nav-li">
        <a className="nav-link" href="/#level" onClick={(e) => handleProtectedClick(e, '/#level')}>
          Leaderboard
        </a>
      </li>
      <li className="nav-li">
        <a className="nav-link" href="/#working">
          How It Works
        </a>
      </li>
      <li className="nav-li">
        <Link className="nav-link" to="/debate" onClick={(e) => handleProtectedClick(e, '/debate')}>
          Join the Arena
        </Link>
      </li>
      <li className="nav-li ml-2">
        {user ? (
          <button onClick={handleLogout} className="px-5 py-2 font-semibold text-black transition-colors rounded-full bg-aqua hover:bg-white text-sm">
            Logout
          </button>
        ) : (
          <Link to="/sign-in" className="px-5 py-2 font-semibold text-black transition-colors rounded-full bg-aqua hover:bg-white text-sm">
            Login
          </Link>
        )}
      </li>
    </ul>
  );
}
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="fixed inset-x-0 z-50 w-full backdrop-blur-lg bg-primary/40">
      <div className="mx-auto c-space max-w-7xl">
        <div className="flex items-center justify-between py-2 sm:py-0">
          <Link
            to="/"
            className="text-xl font-bold transition-colors text-neutral-400 hover:text-white"
          >
            ThinkRiot
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex cursor-pointer text-neutral-400 hover:text-white focus:outline-none sm:hidden"
          >
            <img
              src={isOpen ? "assets/close.svg" : "assets/menu.svg"}
              className="w-6 h-6"
              alt="toggle"
            />
          </button>
          <nav className="hidden sm:flex">
            <Navigation />
          </nav>
        </div>
      </div>
      {isOpen && (
        <motion.div
          className="block overflow-hidden text-center sm:hidden"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ maxHeight: "100vh" }}
          transition={{ duration: 1 }}
        >
          <nav className="pb-5">
            <Navigation />
          </nav>
        </motion.div>
      )}
    </div>
  );
};

export default Navbar;
