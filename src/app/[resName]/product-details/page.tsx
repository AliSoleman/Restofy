'use client'
import React from 'react'
import  MenusProductDetails  from '../../../components/resPage/menuProductDetails'
import ReviewProduct from '@/components/resPage/ReviewProduct'
import FoodDetail from '@/components/resPage/FoodDetail'

const page = () => {


  return (
    <div className=' mt-[60px]'>
      {/* Food Detail */}
      <FoodDetail />

      {/* Review + Description section */}
        <ReviewProduct />

      {/* Similar Food  */}
      <div className='mx-[153px] mb-[60px] mt-[60px] '>
        <h1 className='font-semibold text-[30px] flex justify-center text-Fbrown  '>Similar Food</h1>
        <MenusProductDetails />
      </div>

    
    </div>
  )
}

export default page