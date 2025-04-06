import Image from "next/image";
import React from "react";
import spf4 from '../../../public/resources/spf4.webp'
import star from '../../../public/resources/star.png'
import { Button } from "../ui/button";


const FoodDetail = () => {
  return (
    <div className=" mb-12">
      <div className="w-[1123px] h-[459px] mx-auto flex">
        {/* Image */}
        <div
          className=" rounded-tl-[8px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[8px] w-[539px] h-[459px] overflow-hidden"
        >
          <Image
            src={spf4}
            quality={100}
            alt="About-spf4-Pic"
            className="w-full h-full object-cover"
            width={10000}
            height={10000}
          />
        </div>

        {/* Information about Food */}
        <div className="ml-8 mt-[19.5px] w-[584px]">

          {/* name rate price + - */}
          <div className="items-center relative w-[552px] h-[115px] " >
            <h1 className="text-[30px] font-semibold mb-6 h-[21px]">Food Name</h1>
            <div className="flex items-baseline">
            <Image
            src={star}
            quality={100}
            alt="About-spf4-Pic"
            className="w-[20px] h-[20px] object-cover mr-2"
            width={10000}
            height={10000}
            />
            <h3 className="w-[25px] h-[14px] mr-6 text-xl font-semibold  ">5K</h3>
            <p className="w-[92px] h-[11px] text-FdarkGray">(+140 Client)</p>
            </div>
            <div className="w-[172px] h-12 absolute  right-0 top-0">
              <div className="flex justify-between h-full"> 
                <Button variant="none" className="w-[70px] text-[30px] font-semibold flex justify-center items-center border bg-white text-Fbrown border-Fbrown">+</Button>
                <Button variant="none" className="w-[70px] text-[50px] font-semibold flex justify-center items-center border bg-white  border-FdarkGray text-FdarkGray">-</Button>
              </div>
            </div>
          </div>
          <div className=' h-[1px] bg-FlightGray' />

          {/* title description */}
          <div className=" mt-8">
            <h2 className="text-xl font-semibold text-Fbrown mt-6">By Restaurant Name</h2>
            <p className=" text-FdarkGray mb-8">Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there Discription there  </p>
          </div>

          <div className=' h-[1px] bg-FlightGray' />

          {/* count button */}
          <div className="mt-11 flex ">
            <div className="w-[73px] h-[48px] border border-Fbrown font-semibold text-xl flex justify-center items-center "  >1</div>
            <Button variant={'default'} className={`ml-6 bg-Forange hover:bg-Fbrown px-[40px] py-[23px] w-[168px] font-semibold text-[18.5px] text-white transition-colors duration-500 ease-in-out cursor-pointer`}>Add To Cart</Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FoodDetail;
