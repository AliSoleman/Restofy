import React from 'react'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
  } from "@/components/ui/carousel"
import {ResMain} from '../../utils/mainRestaurant'
import RestaurantCard from './RestaurantCard'

const RestaurantMain = () => {
  return (
    <div>
        
        <div>

            <h1 className='mt-14 font-semibold text-2xl text-center text-Forange'>Restaurant</h1>
            <h2 className='mt-5 mb-10 font-semibold text-3xl text-center text-Fbrown'>Our restaurants an unforgettable dining experience</h2>

        </div>

        <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      className="mx-auto w-[72.5%]"
    >
      <CarouselContent>
        {ResMain.map((Res, index) => (
          <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
            <div className="p-1 w-full">
                <RestaurantCard 
                    image={Res.image}
                    client={Res.client}
                    dish={Res.dish}
                    link={Res.link}
                    name={Res.name}
                    starNum={Res.starNum}
                />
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

export default RestaurantMain