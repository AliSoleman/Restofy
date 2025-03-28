'use client'
import Image from 'next/image'
import React, { useState } from 'react'
import { motion } from 'motion/react'
import { MenuItem } from '@/types/restypes'

const Menu =  ({ items }: { items: MenuItem[] })  => {
    const[whichActiveMenu,setWhichActiveMenu]=useState<number>(0)
  return (
    <div>
        <motion.div
        className="relative flex justify-around items-center"
        // Enable layout animations on the container
        layout
      >
        {items.map((type, index) => (
            <motion.div
              key={index}
              // Each item is also layout-aware
              layout
              className="relative px-3 py-2 rounded-full cursor-pointer"
              onClick={() => setWhichActiveMenu(index)}
            >
              {/* 
                Only render the highlight background in the active item.
                This background uses a shared layoutId so it can animate
                between items.
              */}
              {whichActiveMenu === index && (
                <motion.div
                  className="z-0 absolute inset-0 bg-Fpink rounded-full"
                  layoutId="highlight"
                  transition={{
                    type: "spring",
                    stiffness: 400,  // Increase for snappier motion
                    damping: 30,     // Increase for slower settling
                  }}
                />
              )}

              {/* Item Content */}
              <div className="z-10 relative flex items-center font-semibold text-[21px] select-none">
                <Image
                  src={type.image}
                  alt={type.imgAlt}
                  className="w-[65px] object-cover"
                  width={650}  // Use an appropriate size based on your layout
                  height={650} // These values should match the aspect ratio of your source image
                  objectFit="cover"
                  quality={100}
                />
                <h2 className={`ml-3  transition-colors ease-in-out duration-300 ${whichActiveMenu === index && 'text-Forange'}`}>{type.name}</h2>
              </div>
            </motion.div>
        ))}

      </motion.div>
    </div>
  )
}

export default Menu