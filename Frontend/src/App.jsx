import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './routes/home/Home'
import SignIn from './routes/sign-in/SignIn'
import SignUp from './routes/sign-up/SignUp'

const App = () => {
  return (
    <div className='text-white bg-black'>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/sign-in' element={<SignIn />} />
        <Route path='/sign-up' element={<SignUp />} />
      </Routes>
    </div>
  )
}

export default App
