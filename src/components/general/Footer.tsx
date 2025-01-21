import Link from 'next/link'
import React from 'react'
import { FaFacebookF } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa6";
import { Button } from '../ui/button';
import {Pages} from '../../utils/navbar'

const Footer = () => {
  return (
    <div>
        
        <div className='relative flex justify-between bg-[url(/resources/Footer1.webp)] px-[10%] pt-[50px] w-full h-[421px]'>

            <div className='w-[33%]'>

                <Link href={`/`} scroll={false} >
                    <h1 className='my-auto p-3 font-medium text-2xl text-Forange [&>span]:hover:text-Forange hover:text-Fwhite transition-colors duration-500 cursor-pointer ease-in-out'>Resto<span className='text-Fwhite transition-colors duration-500 ease-in-out'>fy</span></h1>
                </Link>

                <p className='mb-10 px-3 font-normal text-Fwhite'>We are here to serve you, contact us today and find out how we can help you!</p>

                <div className='flex justify-between items-center px-3 w-[65%]'>

                    <a href='#' className='flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full text-[27px] transition-colors duration-300 ease-in-out size-[40px]'><span><FaFacebookF/></span></a>
                    <a href='#' className='flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full text-[27px] transition-colors duration-300 ease-in-out size-[40px]'><span><MdOutlineEmail/></span></a>
                    <a href='#' className='flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full text-[27px] transition-colors duration-300 ease-in-out size-[40px]'><span><FaInstagram/></span></a>
                    <a href='#' className='flex flex-col justify-center items-center bg-Fwhite hover:bg-Forange rounded-full text-2xl transition-colors duration-300 ease-in-out size-[40px]'><span><FaLinkedinIn/></span></a>

                </div>

            </div>

            <div className='flex justify-center w-[33%]'>
                <div>
                <h1 className='my-auto p-3 font-medium text-2xl text-Fwhite transition-colors duration-500 ease-in-out'>Quick Links</h1>

                <div className='flex flex-col justify-around px-6 h-[65%] text-Fwhite'>

                    {Pages.map((Page , i)=>(
                        <Link href={Page.link} scroll={false} key={i} >
                            <p className='font-medium text-xl hover:text-Forange transition-colors duration-300 ease-in-out'>{Page.name}</p>
                        </Link>
                    ))}

                </div>
                </div>
            </div>

            <div className='w-[33%]'>

                <h1 className='my-auto p-3 font-medium text-2xl text-Fwhite transition-colors duration-500 ease-in-out'>Contact Us</h1>
                
                <div className='px-[15px]'>
                    <div>
                        <p className='mb-2 font-medium text-Fwhite text-xl transition-colors duration-300 ease-in-out'>Home</p>

                        <input className='bg-FlightGray p-3 !border-none rounded-md w-full !outline-none'/>
                    </div>
                    <div className='my-4'>
                        <p className='mb-2 font-medium text-Fwhite text-xl transition-colors duration-300 ease-in-out'>Message</p>

                        <textarea className='bg-FlightGray p-3 !border-none rounded-md w-full h-[78px] !outline-none resize-none'/>
                    </div>

                    <Button variant={'default'} className='bg-Forange hover:bg-FlightGray px-[40px] py-[20px] font-semibold text-lg text-white hover:text-Fbrown transition-colors duration-500 cursor-pointer ease-in-out'>
                         Send               
                    </Button>

                </div>
            </div>

            <div className='bottom-[7.5px] left-[50%] absolute text-white translate-x-[-50%]'>

                <p className='opacity-90 font-light text-base tracking-wide cursor-default'>Copyright © 2025 | Restofy</p>

            </div>

        </div>

    </div>
  )
}

export default Footer