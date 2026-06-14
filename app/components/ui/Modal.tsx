import * as React from "react";
import { X } from "lucide-react";
import { cn } from "./Button";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  danger?: boolean;
}

export function Modal({ isOpen, onClose, title, children, footer, size = "md", danger }: ModalProps) {
  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      <div 
        className={cn(
          "relative z-50 w-full rounded-[28px] bg-[var(--card-bg)] shadow-[var(--shadow-modal)] outline-none overflow-hidden max-h-[90vh] flex flex-col",
          sizes[size]
        )}
      >
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700" />
        <div className={cn("flex items-center justify-between p-6 pb-4 border-b border-[var(--card-border)]", danger && "bg-red-50 dark:bg-red-900/20")}>
          <h2 className={cn("text-[20px] font-medium font-display", danger && "text-red-600 dark:text-red-400")}>{title}</h2>
          <button 
            onClick={onClose}
            className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
        {footer && (
          <div className="p-6 pt-4 border-t border-[var(--card-border)] bg-gray-50/50 dark:bg-gray-800/50 flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
