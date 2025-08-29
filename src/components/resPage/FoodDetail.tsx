"use client";

import Image from "next/image";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { Star, Plus, Minus, ShoppingCart } from "lucide-react";
import spf4 from '../../../public/resources/spf4.webp';


interface FoodDetailProps {
  foodId?: string;
  foodName?: string;
  restaurantName?: string;
  description?: string;
  price?: number;
  rating?: number;
  reviewCount?: number;
  image?: string;
  onAddToCart?: (foodId: string | undefined, quantity: number) => void;
}

const FoodDetail: React.FC<FoodDetailProps> = ({
  foodId,
  foodName = "Delicious Food Name",
  restaurantName = "Restaurant Name",
  description = "A detailed description of the food goes here. This can include ingredients, preparation methods, and what makes this dish special and unique.",
  price = 25.99,
  rating = 4.8,
  reviewCount = 140,
  image = spf4,
  onAddToCart
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const handleQuantityChange = (change: number) => {
    setQuantity(prev => Math.max(1, prev + change));
  };

  const handleAddToCart = async () => {
    setIsAddingToCart(true);
    try {
      onAddToCart?.(foodId, quantity);
      // Can add toast notification here
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };
  return (
    <article className="mb-12 px-4 lg:px-0" aria-label={`Details for ${foodName}`}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 bg-white rounded-2xl shadow-lg overflow-hidden">
          
          {/* صورة الطعام */}
          <div className="lg:w-1/2">
            <div className="relative aspect-square lg:aspect-[4/3] w-full overflow-hidden rounded-tl-2xl rounded-tr-2xl lg:rounded-tr-none lg:rounded-bl-2xl">
              <Image
                src={image}
                alt={`Image of ${foodName}`}
                fill
                className="object-cover transition-transform duration-300 hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              
              {/* Price Badge */}
              <div className="absolute top-4 right-4 bg-orange-500 text-white px-3 py-1 rounded-full font-semibold text-lg shadow-lg">
                ${price.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Food Information */}
          <div className="lg:w-1/2 p-6 lg:p-8 flex flex-col justify-between">
            
            {/* Top Section - Name and Rating */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                    {foodName}
                  </h1>
                  
                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="ml-1 font-semibold text-lg">{rating}</span>
                    </div>
                    <span className="text-gray-500 text-sm">({reviewCount}+ reviews)</span>
                  </div>
                </div>
                
                {/* Quantity Buttons */}
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="w-8 h-8 p-0 hover:bg-white disabled:opacity-50"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center font-semibold">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(1)}
                    className="w-8 h-8 p-0 hover:bg-white"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <hr className="border-gray-200" />
              
              {/* Restaurant Name */}
              <div>
                <h2 className="text-lg font-semibold text-amber-700 mb-2">
                  From {restaurantName}
                </h2>
                
                {/* Description */}
                <p className="text-gray-600 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
            
            <hr className="border-gray-200 my-6" />
            
            {/* Bottom Section - Price and Add Button */}
            <div className="space-y-4">
              {/* Total Price */}
              <div className="flex items-center justify-between">
                <span className="text-lg text-gray-600">Total:</span>
                <span className="text-2xl font-bold text-orange-600">
                  ${(price * quantity).toFixed(2)}
                </span>
              </div>
              
              {/* Add to Cart Button */}
              <Button
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                size="lg"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {isAddingToCart ? 'Adding...' : `Add ${quantity} to Cart`}
              </Button>
              

            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default FoodDetail;