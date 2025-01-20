import { AboutMain, FeatureMain, HeroMain, NavBar, RestaurantMain } from '@/components'
import React from 'react'

const Home = () => {
  return (
    <div className='bg-Fwhite font-robo'>
      
      <NavBar/>

      <HeroMain/>

      <AboutMain/>

      <FeatureMain/>

      <RestaurantMain/>
    </div>
  )
}

export default Home