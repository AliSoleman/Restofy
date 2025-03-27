import React from 'react'
import {TheCard} from '@/components'
import { ResChefs } from '@/utils/resChef'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel'

const ChefRes = () => {
    return (
        <div className='mx-[10%]'>
            
          <div>
    
              <h1 className='mt-14 font-semibold text-Forange text-2xl text-center'>Chef</h1>
              <h2 className='mt-5 mb-10 font-semibold text-Fbrown text-3xl text-center'>Get to know our chefs</h2>
    
          </div>
          <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      className="mx-auto w-[100%]"
    >
      <CarouselContent>
        {ResChefs.map((ResChef, index) => (
          <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
             <div key={index} className="p-1 w-[100%]">
                  <TheCard items={ResChef}/>
                </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className='!bg-transparent -ml-5 !border-0 text-Forange text-9xl' />
      <CarouselNext className='!bg-transparent -mr-5 !border-0 text-Forange text-9xl' />
    </Carousel>

    
        </div>
      )
}

export default ChefRes