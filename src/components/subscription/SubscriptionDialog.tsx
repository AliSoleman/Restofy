"use client";
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FaSpinner } from 'react-icons/fa';

interface SubscriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  planType: string;
  planName: string;
  planPrice: number;
  onSubscribe: (data: { restaurantName: string; email: string; planType: string }) => Promise<void>;
}

const SubscriptionDialog: React.FC<SubscriptionDialogProps> = ({
  isOpen,
  onClose,
  planType,
  planName,
  planPrice,
  onSubscribe
}) => {
  const [formData, setFormData] = useState({
    restaurantName: '',
    email: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    restaurantName: '',
    email: ''
  });

  const validateForm = () => {
    const newErrors = {
      restaurantName: '',
      email: ''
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

    setIsLoading(true);
    try {
      await onSubscribe({
        restaurantName: formData.restaurantName.trim(),
        email: formData.email.trim(),
        planType
      });
      
      // Reset form and close dialog on success
      setFormData({ restaurantName: '', email: '' });
      onClose();
    } catch (error) {
      console.error('Subscription error:', error);
      // Error handling is done in parent component
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setFormData({ restaurantName: '', email: '' });
      setErrors({ restaurantName: '', email: '' });
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-800">
            Subscribe to {planName}
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Enter your restaurant details to get started with our ${planPrice}/month plan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="restaurantName" className="text-sm font-medium text-gray-700">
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
              <p className="text-sm text-red-600">{errors.restaurantName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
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
              <p className="text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Selected Plan:</span>
              <span className="font-semibold text-gray-800">{planName}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-gray-600">Monthly Price:</span>
              <span className="font-bold text-orange-500 text-lg">${planPrice}</span>
            </div>
          </div>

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
              className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <FaSpinner className="animate-spin mr-2" />
                  Processing...
                </div>
              ) : (
                'Subscribe Now'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionDialog;
