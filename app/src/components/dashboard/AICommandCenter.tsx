'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Brain, Sparkles, Loader } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const quickPrompts = [
  '📊 Analyze my spending',
  '🎓 Generate learning plan',
  '📝 Write summary',
  '💡 Suggest ideas',
];

export function AICommandCenter() {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. How can I help you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    setTimeout(() => {
      const aiMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I\'ve analyzed your request. Here are the insights: Your spending has increased by 12% this month. Consider reviewing your budget allocations.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden border-slate-200/50 bg-gradient-to-br from-white via-slate-50/50 to-slate-100/50 dark:border-slate-800/50 dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-900/30">
        <CardHeader className="border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 p-3">
                <Brain size={24} className="text-purple-500" />
              </div>
              <div>
                <CardTitle>AI Command Center</CardTitle>
                <CardDescription>Chat with your AI assistant</CardDescription>
              </div>
            </div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className="rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 p-3"
            >
              <Sparkles size={20} className="text-purple-500" />
            </motion.div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-6">
          <div className="h-64 space-y-3 overflow-y-auto rounded-lg bg-slate-50/50 p-4 dark:bg-slate-900/30">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, x: message.role === 'user' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}
              >
                <div
                  className={cn(
                    'max-w-xs rounded-lg px-4 py-2 text-sm',
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                      : 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-50',
                  )}
                >
                  {message.content}
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex space-x-2 rounded-lg bg-slate-200 px-4 py-3 dark:bg-slate-800">
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    className="h-2 w-2 rounded-full bg-slate-400"
                  />
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    className="h-2 w-2 rounded-full bg-slate-400"
                  />
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                    className="h-2 w-2 rounded-full bg-slate-400"
                  />
                </div>
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {quickPrompts.map((prompt) => (
              <motion.button
                key={prompt}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setInput(prompt);
                }}
                className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                {prompt}
              </motion.button>
            ))}
          </div>

          <div className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything..."
              className="flex-1 rounded-lg border border-slate-200/50 bg-slate-50/50 px-4 py-2 text-sm outline-none transition-colors focus:border-blue-500/50 focus:bg-white dark:border-slate-800/50 dark:bg-slate-900/50 dark:text-slate-50 dark:focus:bg-slate-900"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 p-2 text-white transition-opacity disabled:opacity-50"
            >
              {isLoading ? (
                <Loader size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </motion.button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
