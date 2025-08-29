import React, { useState } from "react";
import { Button } from "../ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { TesMain } from "@/utils/mainTestimonial";
import Image from "next/image";
import malek from "../../../public/resources/malek.webp";

const ReviewProduct = () => {
  const [isDescription, setIsDescription] = useState(false);

  return (
    <div className=" mb-14">
      <div className="flex justify-center">
        <Button
          variant="none"
          className={` ${
            isDescription ? "text-Forange " : "text-Fbrown hover:text-Forange"
          } px-[40px] py-[23px] w-[168px] border-Forange font-semibold text-[24px] transition-colors duration-300 ease-in-out cursor-pointer`}
          onClick={() => setIsDescription(!isDescription)}
        >
          Description
        </Button>

        <Button
          variant="none"
          className={` ${
            isDescription ? "text-Fbrown hover:text-Forange" : "text-Forange "
          } px-[40px] py-[23px] w-[168px] border-Forange font-semibold text-[24px] transition-colors duration-300 ease-in-out cursor-pointer `}
          onClick={() => setIsDescription(!isDescription)}
        >
          Review(20)
        </Button>
      </div>

      <div className="w-[80%] mx-[10%] h-[1px] bg-FlightGray" />

      {/* Discription */}
      {isDescription && (
        <div className="w-[80%] mx-[10%] mt-11 text-[16px] text-FdarkGray">
          Discription there Discription there Discription there Discription
          there Discription there Discription there Discription there
          Discription there Discription there Discription there Discription
          there Discription there Discription there Discription there
          Discription there Discription there Discription there Discription
          there Discription there Discription there Discription there
          Discription there Discription there Discription there Discription
          there Discription there Discription there Discription there
          Discription there Discription there Discription there Discription
          there Discription there Discription there Discription there
          Discription there Discription there .
        </div>
      )}

      {/* Review */}
      {!isDescription && (
        <div className="mx-auto w-[35%] mt-11">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className=" w-full "
          >
            <CarouselContent>
              {TesMain.map((Tes, index) => (
                <CarouselItem key={index}>
                  <div className="p-1 w-full">
                    <div className="flex flex-col justify-around items-center bg-FlightGray p-5 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-full h-[213px]">
                      <h2 className="w-full font-semibold text-2xl text-center text-Fbrown">
                        {Tes.userName}
                      </h2>
                      <p className="w-[90%] text-center text-FdarkGray leading-[30px]">
                        {Tes.message}
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="!border-0 !bg-transparent -ml-5 text-9xl text-Forange" />
            <CarouselNext className="!border-0 !bg-transparent -mr-5 text-9xl text-Forange" />
          </Carousel>
          {/* Add Review Section */}
          <div className="mt-8 space-y-4">
            <h4 className="text-lg font-semibold text-gray-800">Write a Review</h4>
            <div className="flex items-start gap-4">
              {/* User Avatar */}
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-orange-100">
                  <Image
                    src={malek}
                    alt="Your profile"
                    className="w-full h-full object-cover"
                    width={48}
                    height={48}
                  />
                </div>
              </div>

              {/* Comment Input */}
              <div className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Share your thoughts about this dish..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 placeholder-gray-500"
                  />
                  <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-orange-500 hover:text-orange-600 transition-colors duration-200">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewProduct;
