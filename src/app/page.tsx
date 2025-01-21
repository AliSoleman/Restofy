import { AboutMain, FeatureMain, HeroMain, NavBar, RestaurantMain, TestimonialMain } from '@/components'
import React from 'react'

const Home = () => {
  return (
    <div className='bg-Fwhite font-robo'>
      
      <NavBar/>

      <HeroMain/>

      <AboutMain/>

      <FeatureMain/>

      <RestaurantMain/>

      <TestimonialMain/>
    </div>
  )
}

export default Home