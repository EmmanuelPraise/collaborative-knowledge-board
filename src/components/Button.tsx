import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
    
    const variants = {
      primary: 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 focus:ring-black dark:focus:ring-white focus:ring-offset-white dark:focus:ring-offset-black',
      secondary: 'bg-transparent text-black border border-black hover:bg-neutral-100 dark:text-white dark:border-white dark:hover:bg-neutral-900 focus:ring-black dark:focus:ring-white focus:ring-offset-white dark:focus:ring-offset-black',
      danger: 'bg-transparent text-red-600 border border-red-600 hover:bg-red-50 dark:text-red-400 dark:border-red-400 dark:hover:bg-red-950 focus:ring-red-600 dark:focus:ring-red-400 focus:ring-offset-white dark:focus:ring-offset-black',
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${className}`}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
