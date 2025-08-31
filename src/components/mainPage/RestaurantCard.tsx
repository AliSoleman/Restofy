import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { FaStar } from 'react-icons/fa'

const slugify = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')   // replace spaces with -
      .replace(/[^\w-]+/g, ''); // remove non-word chars (optional)

const RestaurantCard = ({ image , name , starNum , dish , client , link }: { image: string ,name: string ,starNum: string ,dish: string, client: string, link: string }) => {
    const slug = slugify(name);

  return (
    <div>
        
        <div className='flex flex-col justify-around items-center bg-FlightGray p-5 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-full h-[379px]'>
            
                <div className='rounded-tl-[4px] rounded-tr-[16px] rounded-bl-[16px] rounded-br-[4px] w-full h-[200px] overflow-hidden'>
                    <Link href={`/${slug}`} target='_blank'>
                    <Image
                        src={image}
                        alt="Res-Main-Pics"
                        width={10000}
                        height={10000}
                        className="w-full h-full object-center object-cover"
                        quality={100}
                    />
                    </Link>
                </div>
                <div className='flex flex-col justify-between items-center mt-5 w-full'>
                    <div className='flex justify-between items-center mb-2 w-full'>

                        <p className='font-semibold text-xl'>{name}</p>
                        <p className='flex'><FaStar className='my-auto mr-2 text-Forange'  /><span className='font-semibold text-FdarkGray text-lg'>{starNum}</span></p>

                    </div>

                    <div className='flex justify-between items-center mt-2 w-full'>

                        <p className='text-FdarkGray'>{dish} Dish</p>
                        <p className='text-FdarkGray'>{client} Client</p>

                    </div>
                </div>
                <div className='mt-5 w-full text-blue-600 text-left'>
                    <a href={`mailto:${link}`}>{link}</a>
                </div>
            </div>

    </div>
  )
}

export default RestaurantCard