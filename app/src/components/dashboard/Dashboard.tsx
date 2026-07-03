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
import { useDashboardData } from '../../hooks/useDashboardData';
import { ErrorBoundary } from '../ErrorBoundary';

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
  const data = useDashboardData();

  const balancePercentage = data.finances.balance > 0 ? 85 : 45;
  const learningProgress = data.learning.totalCards > 0 
    ? Math.round((data.learning.learnedCards / data.learning.totalCards) * 100)
    : 0;
  const agentActivePercentage = Math.round((data.agents.activeAgents / data.agents.totalAgents) * 100);
  const productivityScore = Math.min(100, data.statistics.avgNote * 10 + 30);

  const spendingData = data.finances.trend.map((month, idx) => ({
    label: month.monat.slice(-2),
    value: month.ausgaben,
    color: idx < 3 ? 'rgb(59, 130, 246)' : idx < 5 ? 'rgb(168, 85, 247)' : 'rgb(234, 179, 8)',
  }));

  const categoryData = data.finances.topCategories.map((cat, idx) => {
    const colors = [
      'rgb(34, 197, 94)',
      'rgb(249, 115, 22)',
      'rgb(168, 85, 247)',
      'rgb(59, 130, 246)',
      'rgb(239, 68, 68)',
    ];
    return {
      label: cat.kat.slice(0, 15),
      value: cat.summe,
      color: colors[idx % colors.length],
    };
  });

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

            <ErrorBoundary>
              <motion.div
                variants={itemVariants}
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
              >
                <GlassCard
                  title="Total Balance"
                  value={`€${Math.abs(data.finances.balance).toFixed(2)}`}
                  description="Across all accounts"
                  icon={<Wallet size={24} />}
                  trend={{ value: Math.abs(balancePercentage - 50), isPositive: data.finances.balance > 0 }}
                />
                <GlassCard
                  title="AI Agents Active"
                  value={`${data.agents.activeAgents}/${data.agents.totalAgents}`}
                  description="Working on your tasks"
                  icon={<Brain size={24} />}
                  trend={{ value: agentActivePercentage, isPositive: true }}
                />
                <GlassCard
                  title="Learning Progress"
                  value={`${learningProgress}%`}
                  description="Cards learned this month"
                  icon={<BookOpen size={24} />}
                  trend={{ value: learningProgress > 50 ? 15 : 5, isPositive: true }}
                />
                <GlassCard
                  title="Productivity Score"
                  value={Math.round(productivityScore)}
                  description="Based on activity"
                  icon={<Target size={24} />}
                  trend={{ value: 8, isPositive: true }}
                />
              </motion.div>
            </ErrorBoundary>

            <ErrorBoundary>
              <motion.div variants={itemVariants} className="lg:col-span-2">
                <AICommandCenter />
              </motion.div>
            </ErrorBoundary>

            <ErrorBoundary>
              <motion.div variants={itemVariants}>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    AI Insights & Widgets
                  </h2>
                </div>
                <AIWidgets />
              </motion.div>
            </ErrorBoundary>

            <ErrorBoundary>
              <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <AnalyticsChart
                    title="Spending Trend"
                    description="Your spending over the last 6 months"
                    data={spendingData}
                  />
                </div>
                <AnalyticsChart
                  title="Category Breakdown"
                  description="Your expenses by category"
                  data={categoryData}
                />
              </motion.div>
            </ErrorBoundary>

            <ErrorBoundary>
              <motion.div variants={itemVariants}>
                <ActivityFeed />
              </motion.div>
            </ErrorBoundary>
          </div>
        </motion.main>
      </div>
    </div>
  );
}
