'use client'
import React from 'react'
import { Button } from '../ui/button'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {Pages} from '../../utils/navbar'

const NavBar = () => {
    const pathname = usePathname()
  return (
    <div className='bg-transparent'>
        
        <div className='flex justify-between items-center mx-[10%] h-[76px]'>


            <Link href={`/`} scroll={false} >
                <h1 className='my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown transition-colors duration-500 cursor-pointer ease-in-out'>Resto<span className='text-Fbrown transition-colors duration-500 ease-in-out'>fy</span></h1>
            </Link>

            <div className='flex justify-between items-center  [&>p]:p-3 [&>p]:m-2 [&>p]:cursor-pointer [&>p]:font-semibold [&>p]:text-[17.3px] [&>p]:whitespace-nowrap'>
                {Pages.map((Page , i)=>(
                    <Link href={Page.link} scroll={false} key={i} >
                        <div className='relative p-5 cursor-pointer [&>span]:hover:w-full [&>span]:w-0'>

                            <p className={`${pathname==Page.link?'text-Forange':' text-Fbrown'} mb-1  font-semibold text-[17.3px] whitespace-nowrap`}>{Page.name}</p>
                            <span className={` ${pathname==Page.link?'bg-Forange':' bg-Fbrown'} block  mx-auto -mt-1.5 w-0 h-0.5 duration-300`}/>

                        </div>
                    </Link>
                ))}

            </div>

            <Button variant={'default'} className='bg-Forange hover:bg-Fbrown m-3 px-[50px] py-[20px] font-semibold text-base text-white transition-colors duration-500 cursor-pointer ease-in-out'>
                <Link href={`/login`} scroll={false} >
                     Login               
                </Link>
            </Button>

        </div>

    </div>
  )
}

export default NavBar