import React from 'react'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel'
import {TesMain} from '../../utils/mainTestimonial'

const TestimonialMain = () => {
  return (
    <div className='mb-16'>
        
        <div>

            <h1 className='mt-14 font-semibold text-2xl text-center text-Forange'>Testimonial</h1>
            <h2 className='mt-5 mb-10 font-semibold text-3xl text-center text-Fbrown'>What Are Saying Our Customers</h2>

        </div>

        <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      className="mx-auto w-[35%]"
    >
      <CarouselContent>
        {TesMain.map((Tes, index) => (
          <CarouselItem key={index} >
            <div className="p-1 w-full">
                <div className='flex flex-col justify-around items-center bg-FlightGray p-5 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-full h-[213px]'>

                    <h2 className='w-full font-semibold text-2xl text-center text-Fbrown'>{Tes.userName}</h2>
                    <p className='w-[90%] text-center text-FdarkGray leading-[30px]'>{Tes.message}</p>
            
                </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className='!border-0 !bg-transparent -ml-5 text-9xl text-Forange' />
      <CarouselNext className='!border-0 !bg-transparent -mr-5 text-9xl text-Forange' />
    </Carousel>


    </div>
  )
}

export default TestimonialMain