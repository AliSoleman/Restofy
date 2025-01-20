import { AboutMain, HeroMain, NavBar } from '@/components'
import React from 'react'

const Home = () => {
  return (
    <div className='bg-Fwhite font-robo'>
      
      <NavBar/>

      <HeroMain/>

      <AboutMain/>

    </div>
  )
}

export default Home