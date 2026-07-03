'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  DollarSign,
  FileText,
  Brain,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface Activity {
  id: string;
  type: 'transaction' | 'note' | 'agent' | 'achievement' | 'alert';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
  color: string;
}

const activities: Activity[] = [
  {
    id: '1',
    type: 'transaction',
    title: 'Expense Recorded',
    description: 'Coffee at Starbucks • $4.50',
    timestamp: '2 minutes ago',
    icon: <DollarSign size={18} />,
    color: 'bg-green-500/20 text-green-600 dark:text-green-400',
  },
  {
    id: '2',
    type: 'note',
    title: 'Note Created',
    description: 'Machine Learning Basics • Added 3 flashcards',
    timestamp: '15 minutes ago',
    icon: <FileText size={18} />,
    color: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
  },
  {
    id: '3',
    type: 'agent',
    title: 'AI Analysis Complete',
    description: 'Weekly spending report generated',
    timestamp: '1 hour ago',
    icon: <Brain size={18} />,
    color: 'bg-purple-500/20 text-purple-600 dark:text-purple-400',
  },
  {
    id: '4',
    type: 'achievement',
    title: 'Achievement Unlocked',
    description: 'Learned 50 new vocabulary words',
    timestamp: '3 hours ago',
    icon: <CheckCircle size={18} />,
    color: 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400',
  },
  {
    id: '5',
    type: 'alert',
    title: 'Budget Alert',
    description: 'You\'ve spent 80% of your monthly budget',
    timestamp: '5 hours ago',
    icon: <AlertCircle size={18} />,
    color: 'bg-red-500/20 text-red-600 dark:text-red-400',
  },
];

export function ActivityFeed() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden border-slate-200/50 bg-gradient-to-br from-white via-slate-50/50 to-slate-100/50 dark:border-slate-800/50 dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-900/30">
        <CardHeader className="border-b border-slate-200/50 dark:border-slate-800/50">
          <CardTitle>Activity Feed</CardTitle>
          <CardDescription>Recent actions and updates</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-1">
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileHover={{ backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
                className="flex items-start space-x-4 border-b border-slate-100 px-6 py-4 transition-colors dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30"
              >
                <div className={cn('rounded-lg p-2.5', activity.color)}>
                  {activity.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {activity.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {activity.description}
                  </p>
                </div>

                <span className="flex-shrink-0 text-xs text-slate-500 dark:text-slate-500">
                  {activity.timestamp}
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
