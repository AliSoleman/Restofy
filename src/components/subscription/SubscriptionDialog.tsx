/* eslint-disable no-unused-vars */
"use client";
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FaSpinner, FaCreditCard, FaCalendar, FaLock } from 'react-icons/fa';
import {
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

interface SubscriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  planType: string;
  planName: string;
  planPrice: number;
  onSubscribe: (data: { 
    restaurantName: string; 
    email: string; 
    planType: string;
    paymentIntentId?: string;
  }) => Promise<void>;
}

const SubscriptionDialog: React.FC<SubscriptionDialogProps> = ({
  isOpen,
  onClose,
  planType,
  planName,
  planPrice,
  onSubscribe
}) => {
  const stripe = useStripe();
  const elements = useElements();
  
  const [formData, setFormData] = useState({
    restaurantName: '',
    email: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    restaurantName: '',
    email: '',
    payment: ''
  });
  const [paymentMessage, setPaymentMessage] = useState('');

  const validateForm = () => {
    const newErrors = {
      restaurantName: '',
      email: '',
      payment: ''
    };

    // Validate restaurant name
    if (!formData.restaurantName.trim()) {
      newErrors.restaurantName = 'Restaurant name is required';
    } else if (formData.restaurantName.trim().length < 2) {
      newErrors.restaurantName = 'Restaurant name must be at least 2 characters';
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return !newErrors.restaurantName && !newErrors.email;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!stripe || !elements) {
      setPaymentMessage('Stripe is not loaded yet. Please try again.');
      return;
    }

    setIsLoading(true);
    setPaymentMessage('');
    setErrors(prev => ({ ...prev, payment: '' }));

    // Get all card elements
    const cardNumber = elements.getElement(CardNumberElement);
    const cardExpiry = elements.getElement(CardExpiryElement);
    const cardCvc = elements.getElement(CardCvcElement);

    if (!cardNumber || !cardExpiry || !cardCvc) {
      setPaymentMessage('Please fill in all card details');
      setIsLoading(false);
      return;
    }

    try {
      // Validate card elements before proceeding
      const cardNumberResult = await stripe.createToken(cardNumber);
      if (cardNumberResult.error) {
        setPaymentMessage(cardNumberResult.error.message || 'Card information is invalid');
        setIsLoading(false);
        return;
      }

      // Create payment intent for subscription
      const amount = Math.round(planPrice * 100); // Convert to cents
      const res = await fetch("/api/payment-intents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          amount,
          currency: "usd",
          metadata: {
            subscriptionType: planType,
            restaurantName: formData.restaurantName.trim(),
            planName: planName,
            planPrice: planPrice,
          },
        }),
      });

      const paymentData = await res.json();
      
      if (!res.ok || !paymentData.success) {
        throw new Error(paymentData.error || `API Error: ${res.status}`);
      }

      // Confirm payment
      const result = await stripe.confirmCardPayment(paymentData.clientSecret, {
        payment_method: {
          card: cardNumber,
          billing_details: {
            email: formData.email.trim(),
            name: formData.restaurantName.trim(),
          },
        },
      });

      if (result.error) {
        // Handle different types of Stripe errors
        let errorMessage = "حدث خطأ في الدفع";
        
        switch (result.error.code) {
          case 'incomplete_number':
            errorMessage = "رقم البطاقة غير مكتمل";
            break;
          case 'incomplete_expiry':
            errorMessage = "تاريخ انتهاء البطاقة غير مكتمل";
            break;
          case 'incomplete_cvc':
            errorMessage = "رمز الحماية غير مكتمل";
            break;
          case 'invalid_number':
            errorMessage = "رقم البطاقة غير صحيح";
            break;
          case 'invalid_expiry':
            errorMessage = "تاريخ انتهاء البطاقة غير صحيح";
            break;
          case 'invalid_cvc':
            errorMessage = "رمز الحماية غير صحيح";
            break;
          case 'expired_card':
            errorMessage = "البطاقة منتهية الصلاحية";
            break;
          case 'incorrect_cvc':
            errorMessage = "رمز الحماية غير صحيح";
            break;
          case 'card_declined':
            errorMessage = "تم رفض البطاقة";
            break;
          case 'insufficient_funds':
            errorMessage = "الرصيد غير كافي";
            break;
          default:
            errorMessage = result.error.message || "حدث خطأ في الدفع";
        }
        
        setPaymentMessage(errorMessage);
        console.error("Payment error:", result.error);
      } else {
        if (result.paymentIntent?.status === "succeeded") {
          // Payment succeeded, now create subscription
          await onSubscribe({
            restaurantName: formData.restaurantName.trim(),
            email: formData.email.trim(),
            planType,
            paymentIntentId: result.paymentIntent.id
          });
          
          // Reset form and close dialog on success
          setFormData({ restaurantName: '', email: '' });
          setPaymentMessage('');
          onClose();
        } else {
          setPaymentMessage("Payment was not completed successfully");
        }
      }
    } catch (error) {
      console.error('Subscription error:', error);
      setPaymentMessage("حدث خطأ أثناء معالجة الدفع");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setFormData({ restaurantName: '', email: '' });
      setErrors({ restaurantName: '', email: '', payment: '' });
      setPaymentMessage('');
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-bold text-gray-800 text-2xl">
            Subscribe to {planName}
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Enter your restaurant details and payment information to get started with our ${planPrice}/month plan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Restaurant Information Section */}
          <div className="space-y-4">
            <h3 className="pb-2 border-b font-semibold text-gray-800 text-lg">
              Restaurant Information
            </h3>
            
            <div className="space-y-2">
              <Label htmlFor="restaurantName" className="font-medium text-gray-700 text-sm">
                Restaurant Name *
              </Label>
              <Input
                id="restaurantName"
                type="text"
                placeholder="Enter your restaurant name"
                value={formData.restaurantName}
                onChange={(e) => handleInputChange('restaurantName', e.target.value)}
                className={`w-full ${errors.restaurantName ? 'border-red-500 focus:border-red-500' : ''}`}
                disabled={isLoading}
              />
              {errors.restaurantName && (
                <p className="text-red-600 text-sm">{errors.restaurantName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-medium text-gray-700 text-sm">
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`w-full ${errors.email ? 'border-red-500 focus:border-red-500' : ''}`}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-red-600 text-sm">{errors.email}</p>
              )}
            </div>
          </div>

          {/* Payment Information Section */}
          <div className="space-y-4">
            <h3 className="pb-2 border-b font-semibold text-gray-800 text-lg">
              Payment Information
            </h3>
            
            {/* Card Number */}
            <div className="space-y-2">
              <Label className="flex items-center font-medium text-gray-700 text-sm">
                <FaCreditCard className="mr-2 text-gray-500" />
                Card Number *
              </Label>
              <div className="p-3 border border-gray-300 focus-within:border-orange-500 rounded-md focus-within:ring-1 focus-within:ring-orange-500">
                <CardNumberElement 
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                      invalid: {
                        color: '#fa755a',
                      },
                    },
                    placeholder: '1234 1234 1234 1234',
                    disabled: isLoading,
                  }}
                />
              </div>
            </div>

            {/* Expiry and CVC */}
            <div className="gap-4 grid grid-cols-2">
              <div className="space-y-2">
                <Label className="flex items-center font-medium text-gray-700 text-sm">
                  <FaCalendar className="mr-2 text-gray-500" />
                  Expiration Date *
                </Label>
                <div className="p-3 border border-gray-300 focus-within:border-orange-500 rounded-md focus-within:ring-1 focus-within:ring-orange-500">
                  <CardExpiryElement 
                    options={{
                      style: {
                        base: {
                          fontSize: '16px',
                          color: '#424770',
                          '::placeholder': {
                            color: '#aab7c4',
                          },
                        },
                        invalid: {
                          color: '#fa755a',
                        },
                      },
                      placeholder: 'MM/YY',
                      disabled: isLoading,
                    }}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center font-medium text-gray-700 text-sm">
                  <FaLock className="mr-2 text-gray-500" />
                  Security Code *
                </Label>
                <div className="p-3 border border-gray-300 focus-within:border-orange-500 rounded-md focus-within:ring-1 focus-within:ring-orange-500">
                  <CardCvcElement 
                    options={{
                      style: {
                        base: {
                          fontSize: '16px',
                          color: '#424770',
                          '::placeholder': {
                            color: '#aab7c4',
                          },
                        },
                        invalid: {
                          color: '#fa755a',
                        },
                      },
                      placeholder: '123',
                      disabled: isLoading,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Plan Summary */}
          <div className="bg-gray-50 p-4 border rounded-lg">
            <h4 className="mb-2 font-semibold text-gray-800">Order Summary</h4>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Selected Plan:</span>
              <span className="font-semibold text-gray-800">{planName}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-gray-600">Monthly Price:</span>
              <span className="font-bold text-orange-500 text-lg">${planPrice}</span>
            </div>
            <div className="mt-2 pt-2 border-t">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-800">Total Due Today:</span>
                <span className="font-bold text-green-600 text-xl">${planPrice}</span>
              </div>
            </div>
          </div>

          {/* Error Messages */}
          {paymentMessage && (
            <div className="bg-red-100 p-3 border border-red-400 rounded-md text-red-700">
              {paymentMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-orange-500 hover:from-orange-600 to-red-500 hover:to-red-600 text-white"
              disabled={isLoading || !stripe}
            >
              {isLoading ? (
                <div className="flex justify-center items-center">
                  <FaSpinner className="mr-2 animate-spin" />
                  Processing Payment...
                </div>
              ) : (
                `Pay $${planPrice} & Subscribe`
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionDialog;
