'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { cn } from '@/utils/cn';

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card3D({ children, className, onClick }: Card3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const mouseX = e.clientX - centerX;
    const mouseY = e.clientY - centerY;

    const rotateX = (mouseY / rect.height) * -5;
    const rotateY = (mouseX / rect.width) * 5;

    x.set(rotateY);
    y.set(rotateX);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => setIsHovered(true)}
      style={{
        transformStyle: 'preserve-3d',
        rotateX: y,
        rotateY: x,
        perspective: 1000,
      }}
      onClick={onClick}
      className={cn(
        'relative rounded-2xl cursor-pointer transition-all',
        'bg-gradient-to-br from-white/80 via-slate-50/80 to-slate-100/80',
        'dark:from-slate-900/80 dark:via-slate-900/60 dark:to-slate-800/40',
        'border border-white/40 dark:border-slate-700/40',
        'backdrop-blur-xl shadow-2xl',
        'hover:shadow-3xl',
        className,
      )}
    >
      {isHovered && (
        <motion.div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100"
          style={{
            background: `radial-gradient(600px at ${x}px ${y}px, rgba(147, 51, 234, 0.15), transparent 80%)`,
          }}
        />
      )}

      <motion.div
        animate={{
          boxShadow: isHovered
            ? [
                '0 0 0 1px transparent',
                '0 0 20px 1px rgba(147, 51, 234, 0.3)',
                '0 0 0 1px transparent',
              ]
            : ['0 0 0 1px transparent', '0 0 0 1px transparent', '0 0 0 1px transparent'],
        }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute inset-0 rounded-2xl pointer-events-none"
      />

      {children}
    </motion.div>
  );
}
