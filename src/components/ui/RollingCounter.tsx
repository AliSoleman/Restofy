'use client'
/* eslint-disable prefer-const */
import { motion, AnimatePresence, useInView } from "motion/react";
import { useEffect, useState, useRef } from "react";

const RollingCounter = ({ targetNumber }: { targetNumber: number }) => {
  const [currentNumber, setCurrentNumber] = useState(0); // Start with 0
  const digits = currentNumber
    .toString()
    .padStart(targetNumber.toString().length, "0")
    .split(""); // Pad with zeros for consistency

  // Ref to detect when in view
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false }); // Track visibility

  useEffect(() => {
    if (isInView) {
      // Start rolling the number once in view
      let interval: ReturnType<typeof setInterval>; // Use ReturnType for compatibility
      let current = 0;

      interval = setInterval(() => {
        // Generate random numbers until reaching the target
        current = Math.min(current + Math.floor(Math.random() * targetNumber / 2), targetNumber);
        setCurrentNumber(current);

        // Stop when reaching the target number
        if (current >= targetNumber) clearInterval(interval);
      }, 350); // Adjust speed here

      return () => clearInterval(interval); // Cleanup on unmount
    }
  }, [isInView, targetNumber]);

  return (
    <div
      ref={ref} // Attach the ref to detect in-view state
      className="flex justify-center items-center text-center text-Fbrown"
    >
      {digits.map((digit, index) => (
        <div
          key={index}
          className="relative flex justify-center w-[15px] h-[30px] overflow-hidden"
        >
          <AnimatePresence mode="popLayout">
            <motion.div
              key={digit} // Unique key for each digit
              initial={{ y: index % 2 === 0 ? "-100%" : "100%" }} // Even digits move up, odd digits move down
              animate={{ y: "0%" }} // Slide into view
              exit={{ y: index % 2 === 0 ? "100%" : "-100%" }} // Reverse direction on exit
              transition={{ duration: 0.3 }} // Smooth duration for each animation
              className="absolute font-semibold text-[22px]"
            >
              {digit}
            </motion.div>
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
};

export default RollingCounter;
