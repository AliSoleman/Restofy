/* eslint-disable no-unused-vars */
'use client';
import Image from 'next/image';
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { MenuItem } from '@/types/restypes';

type MenuProps = {
  items: MenuItem[];
  /** Selected label (e.g., "All", "Large meals", ...). If provided, the component is controlled. */
  selected?: string;
  /** Called when a label is selected. Parent should update `selected`. */
  onSelect?: (label: string) => void;
};

/** normalize helper so "Large meals" === "large-meals" === "LargeMeals" */
const norm = (s?: string) =>
  (s ?? '').toLowerCase().replace(/\s+/g, '').replace(/[-_]/g, '');

const Menu: React.FC<MenuProps> = ({ items, selected, onSelect }) => {
  // uncontrolled fallback
  const [internalIndex, setInternalIndex] = useState(0);

  // which index is currently active?
  const activeIndex = useMemo(() => {
    if (selected == null) return internalIndex;
    const idx = items.findIndex((it) => norm(it.name) === norm(selected));
    return idx >= 0 ? idx : 0;
  }, [internalIndex, items, selected]);

  const handlePick = (idx: number) => {
    const label = items[idx]?.name;
    if (!label) return;
    if (onSelect) onSelect(label); // controlled
    else setInternalIndex(idx);    // uncontrolled
  };

  return (
    <div>
      <motion.div className="relative flex justify-around items-center max-md:overflow-x-scroll" layout>
        {items.map((type, index) => {
          const isActive = activeIndex === index;
          return (
            <motion.button
              key={index}
              type="button"
              layout
              onClick={() => handlePick(index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handlePick(index);
                }
                if (e.key === 'ArrowRight') handlePick(Math.min(index + 1, items.length - 1));
                if (e.key === 'ArrowLeft') handlePick(Math.max(index - 1, 0));
              }}
              className="relative px-3 py-2 rounded-full outline-none focus:ring-2 focus:ring-Forange/40 max-md:min-w-[150px] cursor-pointer"
              aria-pressed={isActive}
            >
              {isActive && (
                <motion.div
                  className="z-0 absolute inset-0 bg-Fpink rounded-full"
                  layoutId="highlight"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}

              <div className="z-10 relative flex items-center font-semibold text-[21px] select-none">
                <Image
                  src={type.image}
                  alt={type.imgAlt}
                  className="w-[55px] object-cover"
                  width={650}
                  height={650}
                  quality={100}
                />
                <h2
                  className={`ml-3 transition-colors ease-in-out duration-300 ${
                    isActive ? 'text-Forange' : ''
                  }`}
                >
                  {type.name}
                </h2>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
};

export default Menu;
