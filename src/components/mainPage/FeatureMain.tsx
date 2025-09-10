"use client";
import React from "react";
import Image from "next/image";
import { motion } from "motion/react";

const FeatureMain = () => {
  return (
    <div>
      <div className="relative mt-[75px] w-full h-[400px] max-md:h-[110vh]">
        <Image
          src={`/resources/Feature1.webp`}
          alt="Hero-Main-Pics"
          width={10000}
          height={10000}
          className="w-full h-full object-center object-cover"
          quality={100}
        />

        {/* the backdrip above the pic  */}
        <div className="top-0 left-0 z-[2] absolute bg-[rgba(10,10,10,.8)] w-screen h-full" />
        <div className="top-0 left-0 z-[3] absolute w-full h-full text-center">
          <div>
            <h1 className="relative mt-14 font-semibold text-Forange text-2xl text-center">
              Feature
            </h1>
            <h2 className="mt-5 mb-10 font-semibold text-Fwhite max-md:text-xl text-3xl text-center">
              Our Creative Service
            </h2>
          </div>

          <div className="flex max-md:flex-col justify-between max-md:gap-y-5 mx-auto w-[66%] max-md:w-[90%]">
            <motion.div
              className="flex flex-col justify-around items-center bg-FlightGray p-5 border border-Forange rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] max-md:w-full h-[168px]"
              initial={{ x: "100px", y: "100px", opacity: 0 }}
              whileInView={{ x: "0px", y: "0px", opacity: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 1, // Time it takes to complete one animation cycle
                type: "spring",
                delay: 0.2,
              }}
            >
              <h2 className="w-full font-semibold text-Forange text-2xl text-center">
                Online orders
              </h2>
              <p className="text-Fbrown">
                {" "}
                the possibility of ordering from the menu via the website or
                application.
              </p>
            </motion.div>

            <motion.div
              className="flex flex-col justify-around items-center bg-FlightGray p-5 border border-Forange rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] max-md:w-full h-[168px]"
              initial={{ x: "100px", y: "100px", opacity: 0 }}
              whileInView={{ x: "0px", y: "0px", opacity: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 1, // Time it takes to complete one animation cycle
                type: "spring",
                delay: 0.4,
              }}
            >
              <h2 className="w-full font-semibold text-Forange text-2xl text-center">
                Delivery
              </h2>
              <p className="text-Fbrown">
                {" "}
                meal delivery service to homes or offices.
              </p>
            </motion.div>

            <motion.div
              className="flex flex-col justify-around items-center bg-FlightGray p-5 border border-Forange rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-[30%] max-md:w-full h-[168px]"
              initial={{ x: "100px", y: "100px", opacity: 0 }}
              whileInView={{ x: "0px", y: "0px", opacity: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 1, // Time it takes to complete one animation cycle
                type: "spring",
                delay: 0.6,
              }}
            >
              <h2 className="w-full font-semibold text-Forange text-2xl text-center">
                Online payment
              </h2>
              <p className="text-Fbrown">
                {" "}
                allows you to conduct financial transactions easily.{" "}
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureMain;
