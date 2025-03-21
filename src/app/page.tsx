import { AboutMain, FeatureMain, Footer, HeroMain, NavBar, RestaurantMain, TestimonialMain } from '@/components'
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

      <Footer/>
    </div>
  )
}

export default Home