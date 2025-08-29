'use client'
import { AboutMain, FeatureMain, HeroMain, RestaurantMain, TestimonialMain } from '@/components'
import React, { useEffect } from 'react'

const Home = () => {

  useEffect(() => { 
    const hash = window.location.hash
    if (hash) {
      const id = hash.replace('#', '')
      const el = document.getElementById(id)
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' })
        }, 100) // wait a little to ensure page is ready
      }
    }
  }, [])

  return (
    <div className='bg-Fwhite font-robo'>
      

      <div id="hero">
        <HeroMain />
      </div>

      <div id="about">
        <AboutMain />
      </div>

      <div id="features">
        <FeatureMain />
      </div>

      <div id="restaurant">
        <RestaurantMain />
      </div>

      <div id="testimonials">
        <TestimonialMain />
      </div>

    </div>
  )
}

export default Home