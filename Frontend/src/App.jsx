import React, { useEffect, useState } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Landingpg from './pages/Landingpg';
import Debate from './pages/Debate';
//import DebateArena from './pages/DebateArena';
import DebateArena2 from './pages/debateArena2';
import DebateScorePage from './pages/DebateScorePage';
import NotFound from './pages/NotFound';
//import Home from './routes/home/Home'
import SignIn from './routes/auth/sign-in/page'
import SignUp from './routes/auth/sign-up/page'
import DebateScorePageDummy from './pages/DebateScorePageDummy';
import Profile from './pages/Profile';
import { BASE_URL } from './config';

const App = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const isAuthPage = location.pathname === '/sign-in' || location.pathname === '/sign-up';
      const userDataStr = localStorage.getItem('user');
      
      if (!userDataStr) {
        if (!isAuthPage && location.pathname !== '/') {
          navigate('/sign-in');
        }
        setIsVerifying(false);
        return;
      }
      
      try {
        const user = JSON.parse(userDataStr);
        if (!user.session_token) {
            localStorage.removeItem('user');
            if (!isAuthPage) navigate('/sign-in');
            setIsVerifying(false);
            return;
        }

        const res = await fetch(`${BASE_URL}/verify-session.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_token: user.session_token })
        });
        const data = await res.json();
        
        if (data.success) {
          localStorage.setItem('user', JSON.stringify(data.user));
          if (isAuthPage) {
            navigate('/');
          }
        } else {
          localStorage.removeItem('user');
          if (!isAuthPage && location.pathname !== '/') {
            navigate('/sign-in');
          }
        }
      } catch (err) {
        console.error("Session verification failed", err);
      } finally {
        setIsVerifying(false);
      }
    };
    
    verifySession();
  }, [navigate, location.pathname]);

  if (isVerifying) {
    return <div className="flex items-center justify-center w-full h-screen bg-black text-white">Loading...</div>;
  }

  return (
    <div className='text-white bg-black'>
      <Routes>
        <Route path='/' element={<Landingpg />} />
        <Route path='/sign-in' element={<SignIn />} />
        <Route path='/sign-up' element={<SignUp />} />
        <Route path="/debate" element={<Debate/>} />
        <Route path="/debate/arena" element={<DebateArena2/>} />
        <Route path="/debate/score" element={<DebateScorePage/>} />
        <Route path="/debate-dummy" element={<DebateScorePageDummy/>} />
        <Route path="/profile" element={<Profile/>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App;