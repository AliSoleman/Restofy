"use client";
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  PricingCard,
  FAQItem,
  FeatureComparisonTable,
  SubscriptionDialog
} from '@/components';
import {
  FaChartLine,
  FaHeadset,
  FaGlobe,
  FaShoppingCart,
  FaCloud,
  FaMobile,
  FaLock
} from 'react-icons/fa';

// Initialize Stripe
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  period: string;
  description: string;
  popular: boolean;
  features: string[];
  limitations: string[];
  color: string;
  icon: React.ReactNode;
}

// Main component wrapped with Stripe Elements
export default function SubscriptionPage() {
  return (
    <Elements stripe={stripePromise}>
      <SubscriptionPageContent />
    </Elements>
  );
}

const SubscriptionPageContent = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const router = useRouter();
  const pricingPlans: PricingPlan[] = [
    {
      id: 'basic',
      name: 'Basic Plan',
      price: 19.99,
      originalPrice: undefined,
      period: 'month',
      description: 'Perfect for small restaurants getting started',
      popular: false,
      color: 'from-blue-500 to-blue-600',
      icon: <FaShoppingCart className="text-2xl" />,
      features: [
        'Up to 25 products',
        'Basic analytics',
        'Email support',
        'Mobile responsive design',
        'Basic customization',
        'Order management',
        'Customer reviews'
      ],
      limitations: [
        'No custom domain',
        'Limited storage (1GB)',
        'Basic reporting only'
      ]
    },
    {
      id: 'premium',
      name: 'Premium Plan',
      price: 49.99,
      originalPrice: undefined,
      period: 'month',
      description: 'Ideal for growing restaurants with advanced needs',
      popular: true,
      color: 'from-orange-500 to-red-500',
      icon: <FaChartLine className="text-2xl" />,
      features: [
        'Up to 50 products',
        'Advanced analytics & reports',
        'Priority support',
        'Custom domain',
        'Advanced customization',
        'Inventory management',
        'Marketing tools',
        'Multi-location support',
        'Staff management',
        'Advanced SEO tools'
      ],
      limitations: [
        'Limited storage (10GB)',
        'Up to 5 staff accounts'
      ]
    },
    {
      id: 'enterprise',
      name: 'Enterprise Plan',
      price: 99.99,
      originalPrice: undefined,
      period: 'month',
      description: 'Complete solution for large restaurant chains',
      popular: false,
      color: 'from-purple-500 to-purple-600',
      icon: <FaGlobe className="text-2xl" />,
      features: [
        'Unlimited products',
        'Enterprise analytics & AI insights',
        '24/7 dedicated support',
        'Multiple custom domains',
        'White-label solution',
        'Advanced inventory & supply chain',
        'Full marketing suite',
        'Unlimited locations',
        'Unlimited staff accounts',
        'API access',
        'Custom integrations',
        'Advanced security features',
        'Dedicated account manager'
      ],
      limitations: []
    }
  ];

  const faqs = [
    {
      question: "Can I change my plan anytime?",
      answer: "Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle."
    },
    {
      question: "Is there a free trial available?",
      answer: "We offer a 14-day free trial for all plans. No credit card required to start your trial."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards, PayPal, and bank transfers for enterprise customers."
    },
    {
      question: "Can I cancel my subscription anytime?",
      answer: "Yes, you can cancel your subscription at any time. Your service will continue until the end of your current billing period."
    },
    {
      question: "Do you offer custom solutions?",
      answer: "Yes, we offer custom enterprise solutions for large restaurant chains. Contact our sales team for more information."
    },
    {
      question: "Is my data secure?",
      answer: "Absolutely. We use enterprise-grade security measures including SSL encryption, regular backups, and compliance with international data protection standards."
    }
  ];

  const handleSubscribe = (planId: string) => {
    const plan = pricingPlans.find(p => p.id === planId);
    if (plan) {
      setSelectedPlan(plan);
      setIsDialogOpen(true);
    }
  };

  const handleDialogSubscribe = async (data: {
    restaurantName: string;
    email: string;
    planType: string;
    paymentIntentId?: string;
  }) => {
    try {
      // If we have a paymentIntentId, it means payment was successful
      // Now we create the subscription record
      const subscriptionData = {
        ResturantName: data.restaurantName,
        planType: data.planType,
        email: data.email,
        paymentIntentId: data.paymentIntentId,
        status: 'active', // Since payment was successful
        planPrice: selectedPlan?.price || 0
      };

      console.log('Sending subscription request:', subscriptionData);

      const response = await fetch('/api/Subscription/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscriptionData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        console.log('Subscription created successfully:', result);

        // Show success message
        alert(`Subscription created successfully! Welcome to ${selectedPlan?.name}!`);
        setTimeout(async () => {
          await signOut({ redirect: false });
          router.push("/login");
        }, 1500);


        // You can redirect to dashboard or success page
        // window.location.href = `/dashboard`;
      } else {
        console.error('Subscription creation failed:', result);
        alert(`Error: ${result.error || 'Failed to create subscription'}`);
        throw new Error(result.error || 'Failed to create subscription');
      }
    } catch (error) {
      console.error('Error creating subscription:', error);
      if (error instanceof Error) {
        throw error; // Re-throw to be handled by dialog
      }
      throw new Error('Network error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
              Choose Your Perfect
              <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"> Plan</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Transform your restaurant with our comprehensive digital solution.
              From online ordering to advanced analytics, we&apos;ve got everything you need to grow your business.
            </p>

          </motion.div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <PricingCard
                key={plan.id}
                {...plan}
                onSubscribe={handleSubscribe}
                index={index}
                isLoading={false}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Comparison */}
      <FeatureComparisonTable />



      {/* FAQ Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-gray-600">Everything you need to know about our plans</p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <FAQItem
                key={index}
                question={faq.question}
                answer={faq.answer}
                isActive={activeFaq === index}
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>



      {/* Trust Indicators */}
      <section className="py-8 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-8 text-gray-600">
            <div className="flex items-center">
              <FaLock className="mr-2" />
              <span>SSL Secured</span>
            </div>
            <div className="flex items-center">
              <FaCloud className="mr-2" />
              <span>99.9% Uptime</span>
            </div>
            <div className="flex items-center">
              <FaMobile className="mr-2" />
              <span>Mobile Optimized</span>
            </div>
            <div className="flex items-center">
              <FaHeadset className="mr-2" />
              <span>24/7 Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Dialog */}
      {selectedPlan && (
        <SubscriptionDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          planType={selectedPlan.id}
          planName={selectedPlan.name}
          planPrice={selectedPlan.price}
          onSubscribe={handleDialogSubscribe}
        />
      )}
    </div>
  );
};
