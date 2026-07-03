'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Brain,
  Calendar,
  FileText,
  Home,
  Menu,
  Settings,
  X,
  BookOpen,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { icon: <Home size={20} />, label: 'Dashboard', href: '#', badge: 0 },
  { icon: <Brain size={20} />, label: 'AI Agents', href: '#', badge: 3 },
  { icon: <BookOpen size={20} />, label: 'Knowledge', href: '#', badge: 0 },
  { icon: <DollarSign size={20} />, label: 'Finance', href: '#', badge: 0 },
  { icon: <Calendar size={20} />, label: 'Calendar', href: '#', badge: 5 },
  { icon: <BarChart3 size={20} />, label: 'Analytics', href: '#', badge: 0 },
  { icon: <FileText size={20} />, label: 'Documents', href: '#', badge: 12 },
  { icon: <Settings size={20} />, label: 'Settings', href: '#', badge: 0 },
];

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [activeNav, setActiveNav] = useState(0);

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </Button>

      {/* Sidebar */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'fixed left-0 top-0 h-screen w-64 border-r border-slate-200/50 bg-white/80 backdrop-blur-xl dark:border-slate-800/50 dark:bg-slate-950/80 md:relative',
          'z-40 flex flex-col overflow-hidden',
        )}
      >
        {/* Logo */}
        <div className="flex items-center space-x-3 border-b border-slate-200/50 px-6 py-6 dark:border-slate-800/50">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-blue-500">
            <Brain size={24} className="text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold">RED OS</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">v2.0</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          {navItems.map((item, index) => (
            <motion.button
              key={index}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveNav(index)}
              className={cn(
                'relative w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors',
                activeNav === index
                  ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-slate-950 dark:from-purple-500/30 dark:to-blue-500/30 dark:text-slate-50'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900/50',
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="opacity-80">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              {activeNav === index && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-purple-500/10 to-blue-500/10 -z-10"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-200/50 px-4 py-4 dark:border-slate-800/50">
          <div className="rounded-lg bg-gradient-to-br from-slate-100 to-slate-50 p-4 dark:from-slate-900 dark:to-slate-800">
            <p className="mb-3 text-xs font-semibold">Pro Features</p>
            <Button variant="default" className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90">
              Upgrade Now
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Overlay for Mobile */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/20 md:hidden"
        />
      )}
    </>
  );
}
