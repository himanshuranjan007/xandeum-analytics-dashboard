'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <motion.div
        className={cn(
          'border-black bg-xandeum-orange shadow-brutal-sm',
          sizeClasses[size]
        )}
        animate={{ 
          rotate: 360,
          scale: [1, 1.1, 1]
        }}
        transition={{ 
          rotate: { duration: 0.8, repeat: Infinity, ease: 'linear' },
          scale: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }
        }}
      />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center space-y-6 animate-fade-in">
      <div className="relative">
        <LoadingSpinner size="lg" />
        <motion.div
          className="absolute inset-0 border-4 border-black"
          animate={{ 
            rotate: [0, 360],
            scale: [1, 1.2, 1]
          }}
          transition={{ 
            rotate: { duration: 2, repeat: Infinity, ease: 'linear' },
            scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
          }}
        />
      </div>
      <motion.p
        className="text-lg font-bold uppercase tracking-wider text-black dark:text-white px-4 py-2 bg-white dark:bg-gray-900 border-3 border-black shadow-brutal-sm"
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        Loading data...
      </motion.p>
    </div>
  );
}

export function CardLoader() {
  return (
    <div className="h-full flex items-center justify-center p-8 animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner size="md" />
        <div className="h-2 w-24 bg-gray-200 dark:bg-gray-800 border-2 border-black skeleton-brutal" />
      </div>
    </div>
  );
}

export function BrutalSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('bg-gray-200 dark:bg-gray-800 border-2 border-black skeleton-brutal', className)} />
  );
}
