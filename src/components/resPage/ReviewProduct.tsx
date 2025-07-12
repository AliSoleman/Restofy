import React, { useState } from 'react'
import { Button } from '../ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel'
import { TesMain } from '@/utils/mainTestimonial';
import Image from 'next/image';
import malek from '../../../public/resources/malek.webp'


const ReviewProduct = () => {

  const [isDescription , setIsDescription] = useState(false);

  return (
    <div className=' mb-14'>
      <div className='flex justify-center'>
        <Button
        variant="none"
        className={` ${isDescription ? 'text-Forange ' : 'text-Fbrown hover:text-Forange'} px-[40px] py-[23px] w-[168px] border-Forange font-semibold text-[24px] transition-colors duration-300 ease-in-out cursor-pointer`}
        onClick={() => setIsDescription(!isDescription) }
        >Description</Button>

        <Button
        variant="none"
        className={` ${isDescription ? 'text-Fbrown hover:text-Forange' : 'text-Forange '  } px-[40px] py-[23px] w-[168px] border-Forange font-semibold text-[24px] transition-colors duration-300 ease-in-out cursor-pointer `}
        onClick={() => setIsDescription(!isDescription) }
        >Review(20)</Button>
      </div>

      <div className='w-[80%] mx-[10%] h-[1px] bg-FlightGray' />

      {/* Discription */}
      {isDescription &&
        <div className='w-[80%] mx-[10%] mt-11 text-[16px] text-FdarkGray' >
          Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there  Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there 
          Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there . 
        </div>
      }

      {/* Review */}
      {!isDescription &&
      <div className='mx-auto w-[35%] mt-11'>
        <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className=" w-full "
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
        <div className=' mt-8 flex '>
          {/* picture */}
          <div className='w-12 h-12 '> 
          <Image
                src={malek}  alt="Malek"
                className=" w-12 h-12 rounded-full object-cover"
            />
          </div>

          {/* comment */}
          <div className=' rounded-full bg-FlightGray w-[472px] ml-2 flex justify-center '>
            Some Text
          </div>
        </div>
      </div>
      }

    </div>
  )
}

export default ReviewProduct