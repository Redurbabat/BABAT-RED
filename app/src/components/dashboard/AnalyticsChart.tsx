'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface DataPoint {
  label: string;
  value: number;
  color: string;
}

interface AnalyticsChartProps {
  title: string;
  description?: string;
  data: DataPoint[];
  type?: 'bar' | 'line' | 'area';
}

export function AnalyticsChart({
  title,
  description,
  data,
}: AnalyticsChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden border-slate-200/50 bg-gradient-to-br from-white via-slate-50/50 to-slate-100/50 dark:border-slate-800/50 dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-900/30">
        <CardHeader className="border-b border-slate-200/50 dark:border-slate-800/50">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="flex items-end justify-between gap-2 h-48">
              {data.map((point, index) => {
                const height = (point.value / maxValue) * 100;
                return (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    className="flex-1 rounded-t-lg bg-gradient-to-t cursor-pointer transition-opacity hover:opacity-80"
                    style={{
                      background: `linear-gradient(to top, ${point.color}, ${point.color}40)`,
                      borderTopLeftRadius: '8px',
                      borderTopRightRadius: '8px',
                    }}
                    title={`${point.label}: ${point.value}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 md:grid-cols-6 text-center">
              {data.map((point, index) => (
                <div key={index} className="text-xs text-slate-600 dark:text-slate-400">
                  <p className="font-medium">{point.label}</p>
                  <p className="text-slate-500 dark:text-slate-500 text-xs">{point.value}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
