import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-12 w-full border-3 border-black bg-white dark:bg-gray-900 px-4 py-3 text-sm font-medium shadow-brutal-sm placeholder:text-gray-500 placeholder:font-normal focus-visible:outline-none focus-visible:shadow-brutal focus-visible:translate-x-[1px] focus-visible:translate-y-[1px] focus-visible:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 ease-out',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
