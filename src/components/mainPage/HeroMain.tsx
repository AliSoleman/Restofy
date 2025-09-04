"use client";
import React, { useRef } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
} from "../ui/carousel";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { HeroMainPics } from "../../utils/mainHero";
import { Button } from "../ui/button";
import Link from "next/link";
import { motion } from "motion/react";

const HeroMain = () => {
  const autoplayInstance = useRef(
    Autoplay({
      delay: 4500,
    })
  );

  const handleMouseEnter = () => {
    autoplayInstance.current.stop(); // Stop autoplay when hovered
  };

  const handleMouseLeave = () => {
    autoplayInstance.current.play(); // Resume autoplay when hover ends
  };

  return (
    <div className="max-w-screen overflow-hidden">
      <div
        className="max-w-screen h-[calc(100vh-70px)] overflow-hidden"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Carousel
          className="h-[calc(100vh-70px)]"
          plugins={[autoplayInstance.current]} // Pass the autoplay instance here
          opts={{
            loop: true,
          }}
        >
          <CarouselContent>
            {HeroMainPics.map((Pic, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[calc(100vh-70px)]">
                  <Image
                    src={Pic.pic}
                    alt="Hero-Main-Pics"
                    width={10000}
                    height={10000}
                    className="w-full h-full object-center object-cover"
                    quality={100}
                  />

                  {/* the backdrip above the pic  */}
                  <div className="top-0 left-0 z-[2] absolute bg-[rgba(10,10,10,.7)] w-screen h-[calc(100vh-70px)]" />

                  {/* the text and the button */}
                  <div className="top-[50%] left-[50%] z-[3] absolute text-white text-center translate-x-[-50%] translate-y-[-50%]">
                    <h1 className="flex justify-center font-bold text-[43px] cursor-default">
                      {Pic.mainText}{" "}
                      <motion.p
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        transition={{ duration: 0.5, type: "spring" }}
                        viewport={{ once: true }}
                        className="ml-2.5 text-Forange"
                      >
                        {" "}
                        {Pic.resNameF}
                        <span className="text-Fwhite">{Pic.resNameL}</span>
                      </motion.p>
                    </h1>
                    <h3 className="mx-auto my-3 w-[90%] font-medium text-2xl cursor-default">
                      {Pic.seconderyText}
                    </h3>
                    <p className="mx-auto mb-5 w-[67%] cursor-default">
                      {Pic.lastText}
                    </p>
                    <Button
                      variant={"default"}
                      className="bg-Forange hover:bg-Fbrown m-3 px-[40px] py-[20px] border-2 border-Forange font-semibold text-white text-base transition-colors duration-500 ease-in-out cursor-pointer"
                    >
                      <Link href={Pic.buttonLink} scroll={false}>
                        {Pic.buttonText}
                      </Link>
                    </Button>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="bottom-[10%] left-[50%] absolute translate-x-[-50%]">
            <CarouselDots />
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default HeroMain;
