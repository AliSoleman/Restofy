"use client";
import React, { useRef } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
} from "../ui/carousel";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay"; // ✅ make sure versions match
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
    autoplayInstance.current.stop();
  };

  const handleMouseLeave = () => {
    autoplayInstance.current.play();
  };

  return (
    <div className="max-w-screen overflow-hidden">
      <div
        className="max-w-screen h-[80vh] md:h-[calc(100vh-70px)] overflow-hidden"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Carousel
          className="h-[80vh] md:h-[calc(100vh-70px)]"
          plugins={[autoplayInstance.current!]} // ✅ force unwrap
          opts={{
            loop: true,
          }}
        >
          <CarouselContent>
            {HeroMainPics.map((Pic, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[80vh] md:h-[calc(100vh-70px)]">
                  <Image
                    src={Pic.pic}
                    alt="Hero-Main-Pics"
                    width={10000}
                    height={10000}
                    className="w-full h-full object-center object-cover"
                    quality={100}
                    priority={index === 0}
                  />

                  {/* backdrop over the image */}
                  <div className="top-0 left-0 z-[2] absolute bg-[rgba(10,10,10,.7)] w-screen h-[80vh] md:h-[calc(100vh-70px)]" />

                  {/* text + button */}
                  <div className="top-1/2 left-1/2 z-[3] absolute px-4 md:px-0 max-md:w-[90vw] text-white text-center -translate-x-1/2 -translate-y-1/2">
                    <h1 className="flex flex-wrap md:flex-nowrap justify-center font-bold text-[28px] md:text-[43px] leading-tight cursor-default">
                      {Pic.mainText}{" "}
                      <motion.p
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        transition={{ duration: 0.5, type: "spring" }}
                        viewport={{ once: true }}
                        className="md:ml-2.5 text-Forange"
                      >
                        {Pic.resNameF}
                        <span className="text-Fwhite">{Pic.resNameL}</span>
                      </motion.p>
                    </h1>

                    <h3 className="mx-auto my-3 w-[95%] md:w-[90%] font-medium text-lg md:text-2xl cursor-default">
                      {Pic.seconderyText}
                    </h3>

                    <p className="mx-auto mb-5 w-[92%] md:w-[67%] text-sm md:text-base cursor-default">
                      {Pic.lastText}
                    </p>

                    <Link href={Pic.buttonLink} scroll={false}>
                      <Button
                        variant={"default"}
                        className="bg-Forange hover:bg-Fbrown m-3 px-5 md:px-[40px] py-3 md:py-[20px] border-2 border-Forange font-semibold text-white text-sm md:text-base transition-colors duration-500 ease-in-out cursor-pointer"
                      >
                        {Pic.buttonText}
                      </Button>
                    </Link>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* dots */}
          <div className="bottom-6 md:bottom-[10%] left-1/2 absolute -translate-x-1/2">
            <CarouselDots />
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default HeroMain;
