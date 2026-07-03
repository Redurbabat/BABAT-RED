'use client';

import {
  Wallet,
  Brain,
  BookOpen,
  Target,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlassCard } from './GlassCard';
import { AICommandCenter } from './AICommandCenter';
import { AnalyticsChart } from './AnalyticsChart';
import { ActivityFeed } from './ActivityFeed';
import { AIWidgets } from './AIWidgets';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export function Dashboard() {
  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Topbar />

        <motion.main
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex-1 overflow-auto"
        >
          <div className="space-y-6 p-4 md:p-8">
            <motion.div variants={itemVariants}>
              <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                  Welcome back, User 👋
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  Here's what's happening with your personal OS today.
                </p>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
            >
              <GlassCard
                title="Total Balance"
                value="$24,580"
                description="Across all accounts"
                icon={<Wallet size={24} />}
                trend={{ value: 12, isPositive: true }}
              />
              <GlassCard
                title="AI Agents Active"
                value="8/10"
                description="Working on your tasks"
                icon={<Brain size={24} />}
                trend={{ value: 33, isPositive: true }}
              />
              <GlassCard
                title="Learning Progress"
                value="73%"
                description="This month's goal"
                icon={<BookOpen size={24} />}
                trend={{ value: 8, isPositive: true }}
              />
              <GlassCard
                title="Productivity Score"
                value="92"
                description="Weekly average"
                icon={<Target size={24} />}
                trend={{ value: 5, isPositive: true }}
              />
            </motion.div>

            <motion.div variants={itemVariants} className="lg:col-span-2">
              <AICommandCenter />
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  AI Insights & Widgets
                </h2>
              </div>
              <AIWidgets />
            </motion.div>

            <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <AnalyticsChart
                  title="Spending Trend"
                  description="Your spending over the last 7 days"
                  data={[
                    { label: 'Mon', value: 120, color: 'rgb(59, 130, 246)' },
                    { label: 'Tue', value: 150, color: 'rgb(59, 130, 246)' },
                    { label: 'Wed', value: 90, color: 'rgb(59, 130, 246)' },
                    { label: 'Thu', value: 200, color: 'rgb(168, 85, 247)' },
                    { label: 'Fri', value: 110, color: 'rgb(168, 85, 247)' },
                    { label: 'Sat', value: 180, color: 'rgb(168, 85, 247)' },
                  ]}
                />
              </div>
              <AnalyticsChart
                title="Category Breakdown"
                description="Your expenses by category"
                data={[
                  { label: 'Food', value: 320, color: 'rgb(34, 197, 94)' },
                  { label: 'Transport', value: 180, color: 'rgb(249, 115, 22)' },
                  { label: 'Entertainment', value: 150, color: 'rgb(168, 85, 247)' },
                ]}
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <ActivityFeed />
            </motion.div>
          </div>
        </motion.main>
      </div>
    </div>
  );
}
