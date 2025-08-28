import React from 'react'
import {Menu, TheCard} from '@/components'
import { MenuTypes} from '@/utils/selectionMenu' 
import { SpecialOffers} from '@/utils/SpecialOffer' 
import { motion } from 'motion/react';
import Link from 'next/link';

const SpecialOffer = () => {

  return (
    <div className='mx-[10%]'>
        
      <div>

          <h1 className='mt-14 font-semibold text-Forange text-2xl text-center'>Special Offer</h1>
          <h2 className='mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center'>Enjoy our offers  flavors at special prices</h2>

      </div>

        <Menu items={MenuTypes} />

        <div className='gap-5 grid grid-cols-3 mt-10'>
         {SpecialOffers.map((SpecialOffer, index) => (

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
                <TheCard items={SpecialOffer}/>
              </Link>
            </motion.div>

          ))}
       </div>

    </div>
  )
}

export default SpecialOffer