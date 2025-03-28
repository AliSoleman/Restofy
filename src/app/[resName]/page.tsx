'use client'
import { AboutMain, Hero, SpecialOffer, TestimonialMain ,MenuRes,PopularRes, ChefRes } from '@/components'
import React from 'react'

const page = () => {
  return (
    <div>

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

        <AboutMain/>

        <SpecialOffer/>

        <MenuRes/>

        <PopularRes/>

        <ChefRes/>

        <TestimonialMain/>

        
    </div>
  )
}

export default page