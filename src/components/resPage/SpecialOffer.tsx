import React from 'react'
import {Menu, TheCard} from '@/components'
import { MenuTypes} from '@/utils/selectionMenu' 
import { SpecialOffers} from '@/utils/SpecialOffer' 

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

            <div key={index} className="p-1 w-[100%]">
              <TheCard items={SpecialOffer}/>
            </div>

          ))}
       </div>

    </div>
  )
}

export default SpecialOffer