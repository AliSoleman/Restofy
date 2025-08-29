import React from 'react';
import { motion } from 'motion/react';
import { Card } from '@/components/ui/card';
import { FaQuestionCircle } from 'react-icons/fa';

interface FAQItemProps {
  question: string;
  answer: string;
  isActive: boolean;
  onClick: () => void;
  index: number;
}

const FAQItem: React.FC<FAQItemProps> = ({
  question,
  answer,
  isActive,
  onClick,
  index
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Card className="overflow-hidden">
        <button
          onClick={onClick}
          className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <span className="font-semibold text-gray-800">{question}</span>
          <FaQuestionCircle 
            className={`text-orange-500 transition-transform ${
              isActive ? 'rotate-180' : ''
            }`} 
          />
        </button>
        {isActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="px-6 pb-6"
          >
            <p className="text-gray-600">{answer}</p>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
};

export default FAQItem;
