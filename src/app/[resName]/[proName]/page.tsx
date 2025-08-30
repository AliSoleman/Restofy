"use client";
import React from "react";
import MenuProductDetails from "@/components/resPage/MenuProductDetails";
import ReviewProduct from "@/components/resPage/ReviewProduct";
import FoodDetail from "@/components/resPage/FoodDetail";

const page = () => {
  return (
    <div className="mt-[60px]">
      {/* Food Detail */}
      <FoodDetail />

      {/* Review + Description section */}
      <ReviewProduct
      />

      {/* Similar Food  */}
      <div className="mx-[153px] mt-[60px] mb-[60px]">
        <h1 className="flex justify-center font-semibold text-[30px] text-Fbrown">
          Similar Food
        </h1>
        <MenuProductDetails />
      </div>
    </div>
  );
};

export default page;
