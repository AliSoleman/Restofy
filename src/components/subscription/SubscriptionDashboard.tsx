import React from 'react';
import { motion } from 'motion/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FaCalendarAlt, 
  FaCreditCard, 
  FaDownload, 
  FaCog,
  FaCheckCircle,
  FaExclamationTriangle
} from 'react-icons/fa';

interface SubscriptionData {
  planType: 'basic' | 'premium' | 'enterprise';
  status: 'active' | 'inactive' | 'canceled' | 'expired';
  currentPeriodEnd: string;
  price: number;
  currency: string;
  features: {
    productsLimit: number;
    customDomain: boolean;
    analytics: boolean;
    support: string;
  };
}

interface SubscriptionDashboardProps {
  subscription: SubscriptionData;
  onUpgrade: () => void;
  onCancel: () => void;
  onDownloadInvoice: () => void;
}

const SubscriptionDashboard: React.FC<SubscriptionDashboardProps> = ({
  subscription,
  onUpgrade,
  onCancel,
  onDownloadInvoice
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'expired':
      case 'canceled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <FaCheckCircle className="text-green-600" />;
      case 'expired':
      case 'canceled':
        return <FaExclamationTriangle className="text-red-600" />;
      default:
        return <FaExclamationTriangle className="text-yellow-600" />;
    }
  };

  const getPlanName = (planType: string) => {
    switch (planType) {
      case 'basic':
        return 'Basic Plan';
      case 'premium':
        return 'Premium Plan';
      case 'enterprise':
        return 'Enterprise Plan';
      default:
        return 'Unknown Plan';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Subscription Dashboard</h1>
        <p className="text-gray-600">Manage your Restofy subscription and billing</p>
      </motion.div>

      {/* Current Plan Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">{getPlanName(subscription.planType)}</h2>
              <div className="flex items-center mt-2">
                {getStatusIcon(subscription.status)}
                <span className={`ml-2 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(subscription.status)}`}>
                  {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-800">
                ${subscription.price}<span className="text-lg text-gray-500">/month</span>
              </div>
              <div className="text-gray-500 flex items-center mt-1">
                <FaCalendarAlt className="mr-1" />
                Renews on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Plan Features</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• {subscription.features.productsLimit} Products Limit</li>
                <li>• {subscription.features.customDomain ? 'Custom Domain Included' : 'No Custom Domain'}</li>
                <li>• {subscription.features.analytics ? 'Advanced Analytics' : 'Basic Analytics'}</li>
                <li>• {subscription.features.support} Support</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Button 
                  onClick={onDownloadInvoice}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <FaDownload className="mr-2" />
                  Download Invoice
                </Button>
                <Button 
                  onClick={() => {/* Handle billing settings */}}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <FaCreditCard className="mr-2" />
                  Update Payment Method
                </Button>
                <Button 
                  onClick={() => {/* Handle subscription settings */}}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <FaCog className="mr-2" />
                  Subscription Settings
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        {subscription.planType !== 'enterprise' && (
          <Button 
            onClick={onUpgrade}
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-3 font-semibold"
          >
            Upgrade Plan
          </Button>
        )}
        <Button 
          onClick={onCancel}
          variant="outline" 
          className="border-red-500 text-red-500 hover:bg-red-50 px-6 py-3 font-semibold"
        >
          Cancel Subscription
        </Button>
      </motion.div>

      {/* Usage Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <Card className="p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Usage Statistics</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">0</div>
              <div className="text-gray-600">Products Added</div>
              <div className="text-sm text-gray-500">of {subscription.features.productsLimit} limit</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">0</div>
              <div className="text-gray-600">Orders This Month</div>
              <div className="text-sm text-gray-500">+0% from last month</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">$0</div>
              <div className="text-gray-600">Revenue This Month</div>
              <div className="text-sm text-gray-500">+0% from last month</div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Billing History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <Card className="p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Billing History</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div>
                <div className="font-medium text-gray-800">Monthly Subscription</div>
                <div className="text-sm text-gray-500">{new Date().toLocaleDateString()}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-800">${subscription.price}</div>
                <div className="text-sm text-green-600">Paid</div>
              </div>
            </div>
            <div className="text-center py-4 text-gray-500">
              No additional billing history available
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default SubscriptionDashboard;
