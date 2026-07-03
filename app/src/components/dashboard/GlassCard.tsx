'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface GlassCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function GlassCard({
  title,
  value,
  description,
  icon,
  trend,
  className,
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl p-6',
        'bg-white/40 backdrop-blur-xl border border-white/20',
        'dark:bg-slate-950/40 dark:border-slate-800/30',
        'shadow-lg hover:shadow-xl transition-shadow',
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent dark:from-slate-900/40 -z-10" />

      <motion.div
        animate={{
          background: [
            'linear-gradient(90deg, transparent, transparent)',
            'linear-gradient(90deg, transparent, rgba(147, 51, 234, 0.3))',
            'linear-gradient(90deg, transparent, transparent)',
          ],
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity -z-10"
      />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{value}</h3>
          {description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{description}</p>
          )}
          {trend && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                'mt-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                trend.isPositive
                  ? 'bg-green-500/20 text-green-700 dark:text-green-400'
                  : 'bg-red-500/20 text-red-700 dark:text-red-400',
              )}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </motion.div>
          )}
        </div>
        <motion.div
          whileHover={{ scale: 1.1 }}
          className={cn(
            'rounded-2xl p-4',
            'bg-gradient-to-br from-purple-500/20 to-blue-500/20',
            'dark:from-purple-500/30 dark:to-blue-500/30',
          )}
        >
          <div className="text-purple-500 dark:text-purple-400">{icon}</div>
        </motion.div>
      </div>
    </motion.div>
  );
}
