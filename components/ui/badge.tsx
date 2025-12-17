import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center border-2 border-black px-3 py-1 text-xs font-bold uppercase tracking-wide shadow-brutal-sm transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none',
  {
    variants: {
      variant: {
        default:
          'bg-xandeum-orange text-black',
        secondary:
          'bg-xandeum-purple text-white',
        destructive:
          'bg-red-500 text-white',
        outline: 'bg-white dark:bg-gray-900 text-foreground',
        online:
          'bg-green-400 text-black border-black',
        degraded:
          'bg-yellow-400 text-black border-black',
        offline:
          'bg-red-400 text-white border-black',
        version:
          'bg-blue-400 text-black border-black',
        success:
          'bg-green-300 text-black border-black',
        warning:
          'bg-yellow-300 text-black border-black',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
