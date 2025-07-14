'use client'
import React from 'react'
import poteto from '../../../public/resources/poteto.webp'
import About11 from '../../../public/resources/About1.webp'
import About12 from '../../../public/resources/About2.webp'
import About13 from '../../../public/resources/About3.webp'
import About14 from '../../../public/resources/About4.webp'
import { motion } from "motion/react"

import Image from 'next/image'
// import { Button } from '../ui/button'
// import Link from 'next/link'
import RollingCounter from '../ui/RollingCounter'
const AboutMain = () => {
  return (
    <div className='relative' >
        <div className='top-0 left-[-2.5%] absolute w-[15%]'>

            <Image src={poteto} alt='About-Poteto-Pic' className='w-full object-cover scale-125' width={10000}  height={10000} quality={100}/>

        </div>
        <div className='mx-auto mt-5 w-[80%]'>

            <h1 className='font-semibold text-Forange text-2xl text-center'>About</h1>
            <h2 className='mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center'>Our story experience and innovation in restaurant management</h2>

            <div className='flex justify-between items-center'>

                <div className='relative w-[45%] h-[calc(330px+288px+55px)]'>
                    <motion.div className='top-0 left-0 absolute rounded-tl-[8px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[8px] w-[49%] h-[330px] overflow-hidden'
                      initial={{top:"0px"  ,  height:"330px"}}
                      animate={{top:"42px" , height:"288px"}}
                      transition={{
                        duration: 2, // Time it takes to complete one animation cycle
                        repeat: Infinity, // Infinite looping
                        repeatType: "reverse", // Alternates back and forth
                        ease: "easeInOut", // Smooth easing for the animation
                        repeatDelay: 0.5, // Pause after completing a full loop

                      }}
                    >

                      <Image src={About11} quality={100} alt='About-Poteto-Pic' className='w-full h-full object-cover' width={10000}  height={10000}/>

                    </motion.div>
                    <motion.div className='top-[42px] right-0 absolute rounded-tl-[32px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[32px] w-[49%] h-[288px] overflow-hidden'
                        initial={{top:"42px" , height:"288px"}}
                        animate={{top:"0" , height:"330px"}}
                        transition={{
                          duration: 2, // Time it takes to complete one animation cycle
                          repeat: Infinity, // Infinite looping
                          repeatType: "reverse", // Alternates back and forth
                          ease: "easeInOut", // Smooth easing for the animation
                          repeatDelay: 0.5, // Pause after completing a full loop

                        }}
                    >

                      <Image src={About12} quality={100} alt='About-Poteto-Pic' className='w-full h-full object-cover' width={10000}  height={10000}/>

                    </motion.div>
                    <motion.div className='bottom-[42px] left-0 absolute rounded-tl-[32px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[32px] w-[49%] h-[288px] overflow-hidden'
                    
                    initial={{bottom:"42px" , height:"288px"}}
                    animate={{bottom:"0" , height:"330px"}}
                    transition={{
                      duration: 2, // Time it takes to complete one animation cycle
                      repeat: Infinity, // Infinite looping
                      repeatType: "reverse", // Alternates back and forth
                      ease: "easeInOut", // Smooth easing for the animation
                      repeatDelay: 0.5, // Pause after completing a full loop

                    }}
                    
                    >

                      <Image src={About13} quality={100} alt='About-Poteto-Pic' className='w-full h-full object-cover' width={10000}  height={10000}/>

                    </motion.div>
                    <motion.div className='right-0 bottom-0 absolute rounded-tl-[8px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[8px] w-[49%] h-[330px] overflow-hidden'
                    
                    initial={{bottom:"0px"  ,  height:"330px"}}
                    animate={{bottom:"42px" , height:"288px"}}
                    transition={{
                      duration: 2, // Time it takes to complete one animation cycle
                      repeat: Infinity, // Infinite looping
                      repeatType: "reverse", // Alternates back and forth
                      ease: "easeInOut", // Smooth easing for the animation
                      repeatDelay: 0.5, // Pause after completing a full loop
                    }}

                    >

                      <Image src={About14} quality={100} alt='About-Poteto-Pic' className='w-full h-full object-cover' width={10000}  height={10000}/>

                    </motion.div>
                </div>
                <div className='flex flex-col justify-around w-[45%] h-[calc(330px+158px)]'>
                  <div className='font-semibold text-FdarkGray text-xl leading-9'>

                        <h2 className='mb-2'>Welcome to Restofy!</h2>
                        <p className='w-[85%] leading-10'>We are a restaurant specializing in serving delicious dishes that combine authentic flavors and high quality. Since our establishment in 2024, we use the best fresh and local ingredients to prepare a varied menu that caters to all tastes.</p>

                  </div>
                  {/* <Button variant={'default'} className='bg-Forange hover:bg-Fbrown -mt-10 px-[40px] py-[23px] w-[35%] font-semibold text-[18.5px] text-white transition-colors duration-500 ease-in-out cursor-pointer'>
                        <Link href={`/about`} scroll={false} >
                           Learn More               
                        </Link>
                  </Button> */}

                  <div className='flex justify-between items-center border border-FdarkGray rounded-tl-[8px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[8px] h-[103px]'>

                      <div className='border-Fbrown border-r w-[33.3%] text-Fbrown text-center'>

                          <div className='font-semibold text-[22px]'>
                            <RollingCounter targetNumber={14250} />                          
                          </div>
                          <p className='font-semibold'>Customers</p>
                      </div>

                      <div className='border-Fbrown border-r w-[33.3%] text-Fbrown text-center'>

                          <div className='font-semibold text-[22px]'>
                            <RollingCounter targetNumber={350} />                          
                          </div>
                          <p className='font-semibold'> Meals</p>
                      </div>

                      <div className='w-[33.3%] text-Fbrown text-center'>

                          <div className='font-semibold text-[22px]'>
                            <RollingCounter targetNumber={12000} />                          
                          </div>
                          <p className='font-semibold'>Followers</p>
                      </div>

                  </div>
                </div>

            </div>
        </div>

    </div>
  )
}

export default AboutMain



{/* <div className="relative w-[45%] h-[calc(330px+288px+55px)]">
<motion.div
  className="top-0 left-0 absolute rounded-tl-[8px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[8px] w-[49%] h-[330px] overflow-hidden"
  animate={{
    x: [0, "100%", "100%", 0, 0], // Moving in a square clockwise
    y: [0, 0, "100%", "100%", 0],
  }}
  transition={{
    duration: 16, // Total animation duration for one full loop
    ease: "linear",
    times: [0, 0.25, 0.5, 0.75, 1], // Split into 4 steps
    repeat: Infinity,
    repeatDelay: 3, // Pause after completing a full loop
  }}
>
  <Image
    src={About11}
    alt="About-Poteto-Pic"
    className="w-full h-full object-cover"
    width={10000}
    height={10000}
  />
</motion.div>

<motion.div
  className="top-[42px] right-0 absolute rounded-tl-[32px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[32px] w-[49%] h-[288px] overflow-hidden"
  animate={{
    x: [0, 0, "-100%", "-100%", 0], // Moving in a square clockwise
    y: [0, "100%", "100%", 0, 0],
  }}
  transition={{
    duration: 16, // Total animation duration for one full loop
    ease: "linear",
    times: [0, 0.25, 0.5, 0.75, 1], // Split into 4 steps
    repeat: Infinity,
    repeatDelay: 3, // Pause after completing a full loop
  }}
>
  <Image
    src={About12}
    alt="About-Poteto-Pic"
    className="w-full h-full object-cover"
    width={10000}
    height={10000}
  />
</motion.div>

<motion.div
  className="bottom-[42px] left-0 absolute rounded-tl-[32px] rounded-tr-[8px] rounded-bl-[8px] rounded-br-[32px] w-[49%] h-[288px] overflow-hidden"
  animate={{
    x: [0, 0, "+100%", "+100%", 0], // Moving in a square clockwise
    y: [0, "-100%", "-100%", 0, 0],
  }}
  transition={{
    duration: 16, // Total animation duration for one full loop
    ease: "linear",
    times: [0, 0.25, 0.5, 0.75, 1], // Split into 4 steps
    repeat: Infinity,
    repeatDelay: 3, // Pause after completing a full loop
  }}
>
  <Image
    src={About13}
    alt="About-Poteto-Pic"
    className="w-full h-full object-cover"
    width={10000}
    height={10000}
  />
</motion.div>

<motion.div
  className="right-0 bottom-0 absolute rounded-tl-[8px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[8px] w-[49%] h-[330px] overflow-hidden"
  animate={{
    x: [0, "-100%", "-100%", 0, 0], // Moving in a square clockwise
    y: [0, 0, "-100%", "-100%", 0],
  }}
  transition={{
    duration: 16, // Total animation duration for one full loop
    ease: "linear",
    times: [0, 0.25, 0.5, 0.75, 1], // Split into 4 steps
    repeat: Infinity,
    repeatDelay: 3, // Pause after completing a full loop
  }}
>
  <Image
    src={About14}
    alt="About-Poteto-Pic"
    className="w-full h-full object-cover"
    width={10000}
    height={10000}
  />
</motion.div>
</div> */}