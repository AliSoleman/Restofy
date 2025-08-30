import Image from 'next/image'
import React from 'react'
import { motion } from "motion/react"
import { Button } from '../ui/button'
import Link from 'next/link'
import ment1 from '../../../public/resources/ment1.webp'
import ment2 from '../../../public/resources/ment2.webp'

interface HeroProps {
    pic: string;
    mainText: string;
    resNameF: string;
    resNameL: string;
    seconderyText: string;
    lastText: string;
    buttonText: string;
    link: string;
  }
  
  const Hero: React.FC<HeroProps> = ({
    pic,
    mainText,
    resNameF,
    resNameL,
    seconderyText,
    lastText,
    buttonText,
    link,
  }) => {
  return (
    <div>
        
        <div className="relative h-[calc(100vh-70px)]" >

            <Image
                src={ment1}
                alt="Hero-Main-Pics"
                width={10000}
                height={10000}
                className="top-0 left-[-25px] absolute w-[185px] h-[144px] object-cover"
                quality={100}
            />
            <Image
                src={ment2}
                alt="Hero-Main-Pics"
                width={10000}
                height={10000}
                className="right-[-25px] bottom-0 absolute w-[248px] h-[165px] object-cover"
                quality={100}
            />
            <Image
                src={pic}
                alt="Hero-Main-Pics"
                width={10000}
                height={10000}
                className="w-full h-full object-center object-cover"
                quality={100}
            />

            {/* the text and the button */}
            <div className='top-[30%] left-[-28px] z-[3] isolate absolute bg-white/15 backdrop-blur-sm mx-[10%] p-10 rounded-xl ring-1 ring-black/5 text-white text-left translate-x-[-0%] translate-y-[-30%]'>

            <h1 className='flex justify-left font-bold text-[43px] cursor-default'>{mainText} <motion.p initial={{scale:0}} whileInView={{scale:1}} transition={{duration:0.5 , type:'spring'}} viewport={{once:true}} className='ml-2.5 text-Forange'> {resNameF}<span className='text-Fwhite'>{resNameL}</span></motion.p></h1>
            <h3 className='my-3 ml-0 w-[90%] font-medium text-2xl cursor-default'>{seconderyText}</h3>
            <p className='mb-5 ml-0 w-[67%] cursor-default'>{lastText}</p>
            <Button variant={'default'} className='hidden bg-Forange hover:bg-FlightGray my-3 px-[40px] py-[20px] font-semibold text-white hover:text-Fbrown text-base transition-colors duration-500 ease-in-out cursor-pointer'>
                <Link href={link} scroll={false} >
                    {buttonText}               
                </Link>
            </Button>
            </div>

        </div>

    </div>
  )
}

export default Hero