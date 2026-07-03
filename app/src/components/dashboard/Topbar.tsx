'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search, Bell, Settings, User, Zap } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Topbar() {
  const [searchActive, setSearchActive] = React.useState(false);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'sticky top-0 z-40 border-b border-slate-200/50 bg-white/80 backdrop-blur-xl dark:border-slate-800/50 dark:bg-slate-950/80',
        'md:ml-64',
      )}
    >
      <div className="flex items-center justify-between px-4 py-4 md:px-8">
        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <motion.div
            animate={{ width: searchActive ? '100%' : 'auto' }}
            className={cn(
              'relative rounded-lg border border-slate-200/50 bg-slate-50/50 transition-colors dark:border-slate-800/50 dark:bg-slate-900/50',
              searchActive && 'border-blue-500/50 bg-white dark:bg-slate-900',
            )}
          >
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search..."
              onFocus={() => setSearchActive(true)}
              onBlur={() => setSearchActive(false)}
              className="w-full border-0 bg-transparent py-2 pl-10 pr-4 text-sm outline-none dark:text-slate-50"
            />
          </motion.div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 md:space-x-4">
          {/* AI Quick Action */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="hidden rounded-lg bg-gradient-to-r from-purple-500/20 to-blue-500/20 p-2 transition-colors hover:from-purple-500/30 hover:to-blue-500/30 md:flex"
          >
            <Zap size={20} className="text-purple-500" />
          </motion.button>

          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <Bell size={20} />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
          </motion.button>

          {/* Settings */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <Settings size={20} />
          </motion.button>

          {/* Profile */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-white">
              <User size={18} />
            </div>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
