'use client';

import Image from 'next/image';
import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { FaStar } from 'react-icons/fa';
import { Button } from '../ui/button';
import { SpecialOffersType } from '@/types/restypes';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { CheckCircle2, XCircle, Info, Loader2 } from 'lucide-react';

interface TheCardProps {
  items: SpecialOffersType;
  isCartPage?: boolean;
  isChefCard?: boolean;
  /** Optional: quantity to add (default 1) */
  count?: number;
  /** Called after a successful remove so the parent can refetch/optimistically update */
  // eslint-disable-next-line no-unused-vars
  onRemoved?: (name: string) => void;
}


const slugify = (text: string) =>
  text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

type NoticeType = 'success' | 'error' | 'info';
type Notice = { type: NoticeType; text: string };

const TheCard: React.FC<TheCardProps> = ({
  items,
  isCartPage = false,
  isChefCard = false,
  count = 1,
  onRemoved,
}) => {
  const params = useParams();
  const resName = (params?.resName as string) || '';


  const { data: session, status } = useSession();
  const userEmail =
    (session?.user as { email?: string } | undefined)?.email || '';

  const slug = slugify(items.name);
  const href = `/${resName}/${slug}`;

  const [submitting, setSubmitting] = useState(false);

  // pretty status banner
  const [notice, setNotice] = useState<Notice | null>(null);
  const clearTimer = useRef<NodeJS.Timeout | null>(null);
  const showNotice = (n: Notice, ms = 3000) => {
    setNotice(n);
    if (clearTimer.current) clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => setNotice(null), ms);
  };

  const handleAddToCart = async () => {
    if (!userEmail) {
      showNotice({ type: 'info', text: 'Please sign in to add items to your cart.' });
      return;
    }
    try {
      setSubmitting(true);
      await axios.post(
        `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(slug)}/AddToCart`,
        { email: userEmail, count }
      );
      showNotice({ type: 'success', text: 'Added to cart' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      showNotice({
        type: 'error',
        text: e?.response?.data?.message || 'Failed to add to cart.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveFromCart = async () => {
    if (!userEmail) {
      showNotice({ type: 'info', text: 'Please sign in to manage your cart.' });
      return;
    }
    try {
      setSubmitting(true);
      await axios.delete(
        `/api/restaurant/${encodeURIComponent(resName)}/${encodeURIComponent(slug)}/DeleteFromCart`,
        { data: { email: userEmail } }
      );
      showNotice({ type: 'success', text: 'Removed from cart' });
      // notify parent so it can refetch or optimistically update
      onRemoved?.(items.name);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      showNotice({
        type: 'error',
        text: e?.response?.data?.message || 'Failed to remove item from cart.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const bannerClasses =
    notice?.type === 'success'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : notice?.type === 'error'
      ? 'bg-red-50 text-red-700 ring-red-200'
      : 'bg-orange-50 text-orange-700 ring-orange-200';

  const BannerIcon =
    notice?.type === 'success' ? CheckCircle2 : notice?.type === 'error' ? XCircle : Info;
    const newPriceAfterDiscount = items.oldPrice
    ? Number((items.oldPrice * (1 - (items.discount || 0) / 100)).toFixed(2))
    : Number(items.price?.toFixed(2));
    return (
    <div>
      <div className="relative flex flex-col justify-around items-center bg-FlightGray p-5 rounded-tl-[16px] rounded-tr-[32px] rounded-bl-[32px] rounded-br-[16px] w-full h-[458px] overflow-hidden text-center">
        {/* NEW OFFER ribbon */}
        <div
          className={`${
            !items.offer && 'hidden'
          } top-[-12px] right-[-80px] z-10 absolute bg-Forange px-20 pt-6 pb-2 font-semibold text-white text-xl rotate-45 select-none`}
        >
          <p>NEW</p>
          <p>OFFER</p>
        </div>

        {/* Image (link only if not a chef) */}
        <div className="relative rounded-tl-[4px] rounded-tr-[16px] rounded-bl-[16px] rounded-br-[4px] w-full h-[225px] overflow-hidden">
          {isChefCard ? (
            <Image
              src={items.image}
              alt={items.name}
              width={10000}
              height={10000}
              className="w-full h-full object-center object-cover"
              quality={100}
            />
          ) : (
            <Link href={href}>
              <Image
                src={items.image}
                alt={items.name}
                width={10000}
                height={10000}
                className="w-full h-full object-center object-cover"
                quality={100}
              />
            </Link>
          )}
        </div>

        {/* Title + rating */}
        <div className="flex flex-col justify-between items-center mt-5 w-full">
          <div className="flex justify-between items-center mb-2 w-full">
            <p className="font-semibold text-2xl">{items.name}</p>
            <p className="flex items-center">
              <FaStar className="mr-2 text-Forange text-xl" />
              <span className="font-semibold text-FdarkGray text-xl">
                {items.starNum}
              </span>
            </p>
          </div>

          <div className="flex justify-between items-center mt-2 w-full">
            <p className="text-FdarkGray text-lg">{items.description}</p>
          </div>
        </div>

        {/* Price + meta */}
        <div className="flex justify-between items-center mt-3 w-full">
          <h2 className={` ${(newPriceAfterDiscount == 0 || isChefCard ==true) ? 'hidden' : ''} font-semibold text-3xl`}>
            <span className="text-Forange">{newPriceAfterDiscount}$</span>
            
            <span
              className={`${items.oldPrice == null? 'hidden' : ''} ml-3 text-FdarkGray line-through`}
            >
              {items.oldPrice}$
            </span>
          </h2>
          <p className={`${!items.dish && 'hidden'} text-FdarkGray text-lg`}>{items.dish} Dish</p>
          <p className="text-FdarkGray text-lg">{items.client} Client</p>
        </div>

        {/* Button + pretty banner */}
        {!isChefCard && (
          <div
            className={`${!items.buttonText && 'hidden'} flex flex-col justify-center items-center mt-3 w-full`}
          >
            <Button
              variant="default"
              disabled={submitting || status === 'loading'}
              onClick={isCartPage ? handleRemoveFromCart : handleAddToCart}
              className={`${
                isCartPage ? 'bg-Fbrown hover:bg-Forange' : 'bg-Forange hover:bg-Fbrown'
              } px-[40px] py-[23px] w-1/2 font-semibold text-[18.5px] text-white transition-colors duration-500 ease-in-out cursor-pointer`}
            >
              <span className="flex items-center gap-2 max-md:text-sm">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isCartPage
                  ? submitting
                    ? 'Removing...'
                    : 'Remove from Cart'
                  : submitting
                  ? 'Adding...'
                  : items.buttonText || 'Add to Cart'}
              </span>
            </Button>

            {/* Status banner */}
            {notice && (
              <div role="status" aria-live="polite" className="mt-3 transition-all duration-300 ease-out">
                <div
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm shadow-sm ring-1 ${bannerClasses}`}
                >
                  <BannerIcon className="w-4 h-4" />
                  <span>{notice.text}</span>
                </div>
              </div>
            )}

            {/* Session hint */}
            {!userEmail && status !== 'loading' && (
              <p className="mt-2 text-FdarkGray text-xs">
                <Link href="/login" className="underline">
                  Sign in
                </Link>{' '}
                to manage your cart.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TheCard;
