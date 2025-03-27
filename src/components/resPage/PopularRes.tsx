import React from 'react'
import {TheCard} from '@/components'
import { ResPopular } from '@/utils/resPopular'

const PopularRes = () => {
    return (
        <div className='mx-[10%]'>
            
          <div>
    
              <h1 className='mt-14 font-semibold text-Forange text-2xl text-center'>Popular</h1>
              <h2 className='mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center'>Our popular meals</h2>
    
          </div>
        
            <div className='gap-5 grid grid-cols-3 mt-10'>
             {ResPopular.map((ResPopulars, index) => (
    
                <div key={index} className="p-1 w-[100%]">
                  <TheCard items={ResPopulars}/>
                </div>
    
              ))}
           </div>
    
        </div>
      )
}

export default PopularRes