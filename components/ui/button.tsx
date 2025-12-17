import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-bold uppercase tracking-wide border-3 border-black shadow-brutal transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm hover:scale-[1.02] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-xandeum-orange text-black hover:bg-xandeum-orange/90',
        destructive:
          'bg-red-500 text-white hover:bg-red-600 border-black',
        outline:
          'border-3 border-black bg-white hover:bg-gray-100 text-black dark:bg-gray-900 dark:hover:bg-gray-800 dark:text-white',
        secondary:
          'bg-xandeum-purple text-white hover:bg-xandeum-purple/90 border-black',
        ghost: 'border-0 shadow-none hover:bg-gray-200 dark:hover:bg-gray-800 hover:shadow-none hover:translate-x-0 hover:translate-y-0',
        link: 'text-primary underline-offset-4 hover:underline border-0 shadow-none hover:shadow-none hover:translate-x-0 hover:translate-y-0',
        xandeum:
          'bg-gradient-to-r from-xandeum-orange to-xandeum-purple text-black font-black border-black shadow-brutal-orange hover:shadow-brutal',
        success:
          'bg-green-400 text-black hover:bg-green-500 border-black',
        warning:
          'bg-yellow-400 text-black hover:bg-yellow-500 border-black',
      },
      size: {
        default: 'h-12 px-6 py-3',
        sm: 'h-10 px-4 py-2 text-xs',
        lg: 'h-14 px-10 py-4 text-base',
        icon: 'h-12 w-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
