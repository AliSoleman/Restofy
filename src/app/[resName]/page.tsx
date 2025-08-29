'use client'
import { AboutMain, Hero, SpecialOffer ,MenuRes,PopularRes, ChefRes, TestimonialRes } from '@/components'
import React, { useEffect } from 'react'

const Page = () => {

  useEffect(() => {
    const hash = window.location.hash
    if (hash) {
      const id = hash.replace('#', '')
      const el = document.getElementById(id)
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' })
        }, 100)
      }
    }
  }, [])

  return (
    <div>

      <div id="heroRes">
        <Hero
            pic= "/resources/resMain1.webp"
            mainText="Welcome to "
            resNameF="Resto"
            resNameL="fy"
            seconderyText="where we help you turn your vision of your restaurant into a premium reality!"
            lastText='Join us to explore innovative solutions that will ensure your success in "the culinary world."'
            buttonText="Order Now"
            link="/check-out"
        />
      </div>

      <div id="aboutRes">
        <AboutMain/>
      </div>

      <div id="Menu">
        <SpecialOffer/>
      </div>

        <MenuRes/>

        <PopularRes/>

      <div id="Chefs">
        <ChefRes/>
      </div>

      <div id="testimonialsRes">
        <TestimonialRes/>
      </div>

        
    </div>
  )
}

export default Page