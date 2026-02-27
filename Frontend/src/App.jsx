import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Landingpg from './pages/Landingpg';
import Debate from './pages/Debate';
import NotFound from './pages/NotFound';
//import Home from './routes/home/Home'
import SignIn from './routes/auth/sign-in/page'
import SignUp from './routes/auth/sign-up/page'

const App = () => {
  return (
    <div className='text-white bg-black'>
      <Routes>
        <Route path='/' element={<Landingpg />} />
        <Route path='/sign-in' element={<SignIn />} />
        <Route path='/sign-up' element={<SignUp />} />
        <Route path="/debate" element={<Debate/>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App;