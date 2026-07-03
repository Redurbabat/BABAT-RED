'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  BookOpen,
  Zap,
  Award,
  Clock,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface Widget {
  id: string;
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
  action?: string;
}

const widgets: Widget[] = [
  {
    id: '1',
    title: 'Productivity Score',
    value: '87%',
    subtitle: 'Up 12% this week',
    icon: <TrendingUp size={24} />,
    gradient: 'from-green-500/20 to-emerald-500/20 dark:from-green-600/30 dark:to-emerald-600/30',
    action: 'View Details',
  },
  {
    id: '2',
    title: 'Learning Goal',
    value: '24/30',
    subtitle: 'Days completed',
    icon: <BookOpen size={24} />,
    gradient: 'from-blue-500/20 to-cyan-500/20 dark:from-blue-600/30 dark:to-cyan-600/30',
    action: 'Continue',
  },
  {
    id: '3',
    title: 'Daily Streak',
    value: '14',
    subtitle: 'Days in a row',
    icon: <span className="text-lg">🔥</span>,
    gradient: 'from-orange-500/20 to-red-500/20 dark:from-orange-600/30 dark:to-red-600/30',
    action: 'Keep Going',
  },
  {
    id: '4',
    title: 'AI Insights',
    value: '5',
    subtitle: 'New recommendations',
    icon: <Zap size={24} />,
    gradient: 'from-purple-500/20 to-pink-500/20 dark:from-purple-600/30 dark:to-pink-600/30',
    action: 'Review',
  },
  {
    id: '5',
    title: 'Achievements',
    value: '12',
    subtitle: 'Badges earned',
    icon: <Award size={24} />,
    gradient: 'from-yellow-500/20 to-amber-500/20 dark:from-yellow-600/30 dark:to-amber-600/30',
    action: 'View All',
  },
  {
    id: '6',
    title: 'Time Saved',
    value: '8h',
    subtitle: 'By AI automation',
    icon: <Clock size={24} />,
    gradient: 'from-indigo-500/20 to-blue-500/20 dark:from-indigo-600/30 dark:to-blue-600/30',
    action: 'Learn More',
  },
];

export function AIWidgets() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {widgets.map((widget, index) => (
        <motion.div
          key={widget.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          whileHover={{ y: -4 }}
        >
          <Card className="group relative overflow-hidden border-slate-200/50 bg-gradient-to-br dark:border-slate-800/50">
            <div
              className={cn(
                'absolute inset-0 -z-10 opacity-40 transition-opacity group-hover:opacity-60',
                `bg-gradient-to-br ${widget.gradient}`,
              )}
            />

            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {widget.title}
                  </p>
                  <motion.h3
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="mt-2 text-2xl font-bold text-slate-900 dark:text-white"
                  >
                    {widget.value}
                  </motion.h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
                    {widget.subtitle}
                  </p>
                  {widget.action && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="mt-3 text-xs font-semibold text-purple-600 transition-colors hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
                    >
                      {widget.action} →
                    </motion.button>
                  )}
                </div>
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="text-slate-400 dark:text-slate-600"
                >
                  {widget.icon}
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
