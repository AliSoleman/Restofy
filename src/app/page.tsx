import { AboutMain, FeatureMain, HeroMain, RestaurantMain, TestimonialMain } from '@/components'
import React from 'react'

const Home = () => {
  return (
    <div className='bg-Fwhite font-robo'>
      

      <HeroMain/>

      <AboutMain/>

      <FeatureMain/>

      <RestaurantMain/>

      <TestimonialMain/>

    </div>
  )
}

export default Home