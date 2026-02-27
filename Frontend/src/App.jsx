import { Routes, Route } from 'react-router-dom';
import Landingpg from './pages/Landingpg';
import Debate from './pages/Debate';
import NotFound from './pages/NotFound';
const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Landingpg/>} />
      <Route path="/debate" element={<Debate/>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;
