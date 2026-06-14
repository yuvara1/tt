import * as React from "react";
import { cn } from "./Button";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "available" | "closed" | "sold" | "error" | "shipped" | "farmer" | "retailer" | "admin" | "default";
  size?: "xs" | "sm" | "md";
}

export function Badge({ className, variant = "default", size = "sm", ...props }: BadgeProps) {
  const variants = {
    available: "bg-[#dcfce7] text-[#15803d]",
    closed: "bg-[#fef9c3] text-[#a16207]",
    sold: "bg-[#dbeafe] text-[#1d4ed8]",
    error: "bg-[#fee2e2] text-[#b91c1c]",
    shipped: "bg-[#ede9fe] text-[#6d28d9]",
    farmer: "bg-[#16a34a] text-white",
    retailer: "bg-[#3b82f6] text-white",
    admin: "bg-[#8b5cf6] text-white",
    default: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  };

  const sizes = {
    xs: "text-[10px] px-2 py-0.5",
    sm: "text-[12px] px-2.5 py-[3px]",
    md: "text-[13px] px-3 py-1",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
