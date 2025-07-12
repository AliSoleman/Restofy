'use client'
import React, { useState } from 'react';
import { Menu, TheCard } from '@/components';
import { MenuTypes } from '@/utils/selectionMenu';
import { ResMenu } from '@/utils/resMenu';
import { Button } from '../ui/button';
import { motion } from 'motion/react';
import Link from 'next/link';

const MenuRes = () => {
  // State to track the number of items to display, starting at 6
  const [displayCount, setDisplayCount] = useState(6);

  return (
    <div className='mx-[10%]'>
      <div>
        <h1 className='mt-14 font-semibold text-Forange text-2xl text-center'>Menu</h1>
        <h2 className='mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center'>Choose Your Test</h2>
      </div>

      <Menu items={MenuTypes} />

      <div className='gap-5 grid grid-cols-3 mt-10'>
        {/* Slice ResMenu to limit items to displayCount */}
        {ResMenu.slice(0, displayCount).map((SpecialOffer, index) => (
          <motion.div
          initial={{x:"100px"  ,  y:"100px" , opacity:0}}
          whileInView={{x:"0px" , y:"0px", opacity:1}}      
          viewport={{ once: true }}
          transition={{
            duration: 1, // Time it takes to complete one animation cycle
            type:'spring',
            delay:0.2
              
          }}
           key={index} 
           className="p-1 w-[100%]"
           >
            <Link href={`/demo/product-details`} scroll={false}>
            <TheCard items={SpecialOffer} />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Show the button only if there are more items to display */}
      {displayCount < ResMenu.length && (
        <div className='mt-10'>
          <Button
            variant="outline"
            className={`text-Forange bg-Fwhite hover:text-Fbrown hover:border-Fbrown px-[40px] py-[23px] w-[168px] border-Forange font-semibold text-[18.5px] transition-colors duration-500 ease-in-out cursor-pointer`}
            onClick={() => setDisplayCount(displayCount + 3)} // Increase displayCount by 3
          >
            Show More
          </Button>
        </div>
      )}
    </div>
  );
};

export default MenuRes;