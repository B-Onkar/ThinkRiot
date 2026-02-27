import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './routes/home/Home'
import SignIn from './routes/auth/sign-in/page'
import SignUp from './routes/auth/sign-up/page'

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
