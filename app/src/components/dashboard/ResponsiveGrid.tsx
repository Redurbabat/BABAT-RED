'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface ResponsiveGridProps {
  children: React.ReactNode;
  columns?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const gapClasses = {
  sm: 'gap-2 md:gap-3',
  md: 'gap-4 md:gap-6',
  lg: 'gap-6 md:gap-8',
};

const getColumnClasses = (mobile?: number, tablet?: number, desktop?: number) => {
  const cols = [];
  if (mobile) cols.push(`grid-cols-${mobile}`);
  if (tablet) cols.push(`md:grid-cols-${tablet}`);
  if (desktop) cols.push(`lg:grid-cols-${desktop}`);
  return cols.join(' ');
};

export function ResponsiveGrid({
  children,
  columns = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'md',
  className,
}: ResponsiveGridProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'grid',
        getColumnClasses(columns.mobile, columns.tablet, columns.desktop),
        gapClasses[gap],
        className,
      )}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: index * 0.05,
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
