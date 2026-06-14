import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Loader2 } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", isLoading, children, disabled, ...props },
    ref
  ) => {
    const baseStyles = "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-[10px]";
    
    const variants = {
      primary: "bg-[#16a34a] text-white hover:bg-[#15803d]",
      secondary: "bg-[#f0fdf4] text-[#15803d] hover:bg-[#dcfce7]",
      ghost: "hover:bg-[#f0fdf4] hover:text-[#15803d] text-gray-700 dark:text-gray-300",
      danger: "bg-[#fee2e2] text-[#b91c1c] hover:bg-[#fecaca]",
      outline: "border border-[#e2e8f0] dark:border-[#334155] bg-transparent hover:bg-gray-50 dark:hover:bg-[#1e293b]",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs",
      md: "h-[42px] px-4 py-2 text-sm",
      lg: "h-12 px-8 text-base rounded-[14px]",
      icon: "h-[42px] w-[42px]",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={isLoading || disabled}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
