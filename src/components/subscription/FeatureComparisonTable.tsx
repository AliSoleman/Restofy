import React from 'react';
import { motion } from 'motion/react';

interface FeatureRow {
  feature: string;
  basic: string;
  premium: string;
  enterprise: string;
}

const FeatureComparisonTable: React.FC = () => {
  const features: FeatureRow[] = [
    { feature: 'Products Limit', basic: '10', premium: '100', enterprise: 'Unlimited' },
    { feature: 'Custom Domain', basic: '✗', premium: '✓', enterprise: '✓' },
    { feature: 'Analytics', basic: 'Basic', premium: 'Advanced', enterprise: 'AI-Powered' },
    { feature: 'Support', basic: 'Email', premium: 'Priority', enterprise: '24/7 Dedicated' },
    { feature: 'Staff Accounts', basic: '1', premium: '5', enterprise: 'Unlimited' },
    { feature: 'Storage', basic: '1GB', premium: '10GB', enterprise: 'Unlimited' },
    { feature: 'API Access', basic: '✗', premium: '✗', enterprise: '✓' },
    { feature: 'White Label', basic: '✗', premium: '✗', enterprise: '✓' },
    { feature: 'Multi-location', basic: '✗', premium: '✓', enterprise: '✓' },
    { feature: 'Marketing Tools', basic: '✗', premium: '✓', enterprise: 'Advanced' },
    { feature: 'Inventory Management', basic: '✗', premium: '✓', enterprise: 'Advanced' },
    { feature: 'Mobile App', basic: '✓', premium: '✓', enterprise: 'Custom Branded' }
  ];

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-gray-800 mb-4">Compare All Features</h2>
          <p className="text-xl text-gray-600">See whatis included in each plan</p>
        </motion.div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white rounded-lg shadow-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-4 font-semibold text-gray-800">Features</th>
                <th className="text-center p-4 font-semibold text-gray-800">Basic</th>
                <th className="text-center p-4 font-semibold text-gray-800 bg-orange-50">Premium</th>
                <th className="text-center p-4 font-semibold text-gray-800">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {features.map((row, idx) => (
                <motion.tr
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                >
                  <td className="p-4 font-medium text-gray-800">{row.feature}</td>
                  <td className="p-4 text-center text-gray-600">{row.basic}</td>
                  <td className="p-4 text-center text-gray-600 bg-orange-25">{row.premium}</td>
                  <td className="p-4 text-center text-gray-600">{row.enterprise}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default FeatureComparisonTable;
