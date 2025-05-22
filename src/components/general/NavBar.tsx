'use client'
import React from 'react'
import { Button } from '../ui/button'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Pages, PagesRes } from '../../utils/navbar'
import { useSession, signOut } from 'next-auth/react'

const NavBar = () => {
    const pathname = usePathname()
    const { data: session, status } = useSession()
    const isAuthenticated = status === 'authenticated'
    
    // Conditionally select the menu array based on the current pathname
    const navPages = (pathname === '/' || pathname === '/login' || pathname === '/signup') ? Pages : PagesRes;

    return (
        <div className='bg-transparent'>
            <div className='flex justify-between items-center mx-[10%] h-[76px]'>
                {/* Logo */}
                <Link href={`/`} scroll={false}>
                    <h1 className='my-auto p-3 font-medium text-[27.5px] text-Forange [&>span]:hover:text-Forange hover:text-Fbrown transition-colors duration-500 ease-in-out cursor-pointer'>
                        Resto<span className='text-Fbrown transition-colors duration-500 ease-in-out'>fy</span>
                    </h1>
                </Link>

                {/* Navigation Links */}
                <div className='flex justify-between items-center'>
                    {navPages.map((Page, i) => (
                        <Link href={Page.link} scroll={false} key={i}>
                            <div className='relative p-5 [&>span]:hover:w-full [&>span]:w-0 cursor-pointer'>
                                <p className={`${pathname === Page.link ? 'text-Forange' : 'text-Fbrown'} mb-1 font-semibold text-[17.3px] whitespace-nowrap`}>
                                    {Page.name}
                                </p>
                                <span className={`${pathname === Page.link ? 'bg-Forange' : 'bg-Fbrown'} block mx-auto -mt-1.5 w-0 h-0.5 duration-300`} />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Authentication Buttons */}
                {isAuthenticated ? (
                    <div className="flex items-center gap-4">
                        {/* User profile link */}
                        <Link href="/profile" className="font-semibold text-Fbrown">
                            {session?.user?.name || 'Profile'}
                        </Link>
                        
                        {/* Logout Button */}
                        <Button 
                            variant={'default'} 
                            className='bg-Fbrown hover:bg-Forange m-3 px-[30px] py-[20px] font-semibold text-white text-base transition-colors duration-500 ease-in-out cursor-pointer'
                            onClick={() => signOut({ callbackUrl: '/' })}
                        >
                            Logout
                        </Button>
                    </div>
                ) : (
                    <Button variant={'default'} className='bg-Forange hover:bg-Fbrown m-3 px-[50px] py-[20px] font-semibold text-white text-base transition-colors duration-500 ease-in-out cursor-pointer'>
                        <Link href={`/login`} scroll={false}>
                            Login
                        </Link>
                    </Button>
                )}
            </div>
        </div>
    )
}

export default NavBar