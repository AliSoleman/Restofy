"use client";

import Image from "next/image";
import React from "react";
import { motion } from "motion/react";
import { Button } from "../ui/button";
import Link from "next/link";
import ment1 from "../../../public/resources/ment1.webp";
import ment2 from "../../../public/resources/ment2.webp";

interface HeroProps {
  pic: string;
  mainText: string;
  resNameF: string;
  resNameL: string;
  seconderyText: string;
  lastText: string;
  buttonText: string;
  link: string;
}

const Hero: React.FC<HeroProps> = ({
  pic,
  mainText,
  resNameF,
  resNameL,
  seconderyText,
  lastText,
  buttonText,
  link,
}) => {
  return (
    <div>
      <div className="relative h-[calc(100vh-70px)]">
        {/* background image (z-0) */}
        <Image
          src={pic}
          alt="Hero-Main-Pics"
          width={10000}
          height={10000}
          className="z-0 w-full h-full object-center object-cover"
          quality={100}
          priority
        />

        {/* backdrop overlay (like HeroMain) — above image, below everything else */}
        <div className="top-0 left-0 z-[1] absolute bg-[rgba(10,10,10,.5)] w-full h-full" />

        {/* corner decorations — keep above backdrop */}
        <Image
          src={ment1}
          alt="Corner deco"
          width={10000}
          height={10000}
          className="top-0 left-[-25px] z-[2] absolute w-[185px] h-[144px] object-cover pointer-events-none select-none"
          quality={100}
        />
        <Image
          src={ment2}
          alt="Corner deco"
          width={10000}
          height={10000}
          className="right-[-25px] bottom-0 z-[2] absolute w-[248px] h-[165px] object-cover pointer-events-none select-none"
          quality={100}
        />

        {/* text block — above everything */}
        <div className="top-[30%] left-[-28px] z-[3] absolute bg-white/15 backdrop-blur-sm mx-[10%] p-10 rounded-xl ring-1 ring-black/5 text-white text-left translate-y-[-30%]">
          <h1 className="flex justify-left font-bold text-[43px] cursor-default">
            {mainText}
            <motion.p
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              viewport={{ once: true }}
              className="ml-2.5 text-Forange"
            >
              {resNameF}
              <span className="text-Fwhite">{resNameL}</span>
            </motion.p>
          </h1>

          <h3 className="my-3 ml-0 w-[90%] font-medium text-2xl cursor-default">
            {seconderyText}
          </h3>
          <p className="mb-5 ml-0 w-[67%] cursor-default">{lastText}</p>

          {/* If you want the button visible, remove `hidden` */}
          <Link href={link} scroll={false}>
            <Button
              variant="default"
              className="hidden bg-Forange hover:bg-FlightGray my-3 px-[40px] py-[20px] font-semibold text-white hover:text-Fbrown text-base transition-colors duration-500 ease-in-out cursor-pointer"
            >
              {buttonText}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Hero;
