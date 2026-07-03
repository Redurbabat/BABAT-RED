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
import { useActivityFeed } from '@/hooks/useActivityFeed';

export function ActivityFeed() {
  const activities = useActivityFeed();

  const getIcon = (iconType: string) => {
    const size = 18;
    switch (iconType) {
      case 'dollar':
        return <DollarSign size={size} />;
      case 'file':
        return <FileText size={size} />;
      case 'brain':
        return <Brain size={size} />;
      case 'check':
        return <CheckCircle size={size} />;
      case 'alert':
        return <AlertCircle size={size} />;
      default:
        return <DollarSign size={size} />;
    }
  };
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
                  {getIcon(activity.iconType)}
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
