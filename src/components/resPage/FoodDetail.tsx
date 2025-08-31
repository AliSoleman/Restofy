"use client";

import Image, { StaticImageData } from "next/image";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { Star, Plus, Minus, ShoppingCart, Tag } from "lucide-react";

/** Props you can pass from the product page */
export type FoodDetailProps = {
  foodId?: string;
  foodName: string;
  restaurantName: string;
  description?: string;
  /** Base price from the API */
  price: number;
  /** Absolute discount amount (not percent). If present, we compute final price */
  discount?: number;
  rating?: number;        // e.g. 4.8
  reviewCount?: number;   // e.g. 140
  image: string | StaticImageData;
  // eslint-disable-next-line no-unused-vars
  onAddToCart?: (args: { foodId?: string; quantity: number }) => Promise<void> | void;
};

const FoodDetail: React.FC<FoodDetailProps> = ({
  foodId,
  foodName,
  restaurantName,
  description = "",
  price,
  discount = 0,
  rating = 0,
  reviewCount = 0,
  image,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const hasDiscount = (discount ?? 0) > 0;
  const finalPrice = hasDiscount ? Math.max(0, price - discount) : price;

  const handleQuantityChange = (delta: number) =>
    setQuantity((prev) => Math.max(1, prev + delta));

  const handleAddToCart = async () => {
    try {
      setIsAddingToCart(true);
      await onAddToCart?.({ foodId, quantity });
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <article className="mb-12 px-4 lg:px-0" aria-label={`Details for ${foodName}`}>
      <div className="mx-auto max-w-7xl">
        <div className="flex lg:flex-row flex-col gap-8 bg-white shadow-lg rounded-2xl overflow-hidden">
          {/* Image */}
          <div className="lg:w-1/2">
            <div className="relative rounded-tl-2xl rounded-tr-2xl lg:rounded-tr-none lg:rounded-bl-2xl w-full aspect-square lg:aspect-[4/3] overflow-hidden">
              <Image
                src={image}
                alt={`Image of ${foodName}`}
                fill
                className="object-cover hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />

              {/* Price badge (with discount if available) */}
              <div className="top-4 right-4 absolute flex flex-col items-end gap-1">
                <div className="bg-orange-500 shadow-lg px-3 py-1 rounded-full font-semibold text-white text-lg">
                  ${finalPrice.toFixed(2)}
                </div>
                {hasDiscount && (
                  <div className="flex items-center gap-1 bg-white/90 shadow px-2 py-1 rounded-full font-semibold text-orange-600 text-sm">
                    <Tag className="w-4 h-4" />
                    <span>Save ${discount.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between p-6 lg:p-8 lg:w-1/2">
            {/* Title + rating + qty */}
            <div className="space-y-4">
              <div className="flex sm:flex-row flex-col sm:justify-between sm:items-start gap-4">
                <div className="flex-1">
                  <h1 className="mb-2 font-bold text-gray-900 text-2xl lg:text-3xl">
                    {foodName}
                  </h1>

                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                      <Star className="fill-yellow-400 w-5 h-5 text-yellow-400" />
                      <span className="ml-1 font-semibold text-lg">
                        {rating.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-gray-500 text-sm">
                      ({reviewCount}+ reviews)
                    </span>
                  </div>
                </div>

                {/* Quantity control */}
                <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="hover:bg-white disabled:opacity-50 p-0 w-8 h-8"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 font-semibold text-center">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(1)}
                    className="hover:bg-white p-0 w-8 h-8"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <hr className="border-gray-200" />

              {/* Restaurant + description */}
              <div>
                <h2 className="mb-2 font-semibold text-amber-700 text-lg">
                  From {restaurantName}
                </h2>
                {!!description && (
                  <p className="text-gray-600 leading-relaxed">{description}</p>
                )}
              </div>
            </div>

            <hr className="my-6 border-gray-200" />

            {/* Total + add button */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-lg">Total:</span>
                <div className="flex items-center gap-2">
                  {hasDiscount && (
                    <span className="font-medium text-gray-400 line-through">
                      ${(price * quantity).toFixed(2)}
                    </span>
                  )}
                  <span className="font-bold text-orange-600 text-2xl">
                    ${(finalPrice * quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              <Button
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-70 px-6 py-3 rounded-lg w-full font-semibold text-white disabled:transform-none hover:scale-[1.02] transition-all duration-200 disabled:cursor-not-allowed transform"
                size="lg"
              >
                <ShoppingCart className="mr-2 w-5 h-5" />
                {isAddingToCart ? "Adding..." : `Add ${quantity} to Cart`}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default FoodDetail;
