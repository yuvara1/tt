import * as React from "react";
import { cn } from "./ui/Button";
import { ArrowDown, ArrowUp } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  variant?: "green" | "blue" | "amber" | "purple";
  trend?: {
    value: number;
    isUp: boolean;
  };
}

const VARIANTS = {
  green: { accent: "#16a34a", iconBg: "#dcfce7", iconText: "#16a34a", iconBgDark: "rgba(22,163,74,0.18)" },
  blue: { accent: "#3b82f6", iconBg: "#dbeafe", iconText: "#3b82f6", iconBgDark: "rgba(59,130,246,0.18)" },
  amber: { accent: "#a67c3d", iconBg: "#fef3c7", iconText: "#a67c3d", iconBgDark: "rgba(166,124,61,0.22)" },
  purple: { accent: "#8b5cf6", iconBg: "#ede9fe", iconText: "#8b5cf6", iconBgDark: "rgba(139,92,246,0.18)" },
} as const;

export function StatCard({ title, value, icon: Icon, variant = "green", trend }: StatCardProps) {
  const v = VARIANTS[variant];

  return (
    <div
      className="group relative overflow-hidden bg-[var(--card-bg)] rounded-[14px] p-6 shadow-[var(--shadow-card-rest)] transition-all duration-300 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5 border border-[var(--card-border)]"
    >
      {/* Persistent left accent — no layout shift on hover */}
      <span
        className="absolute inset-y-0 left-0 w-1 opacity-60 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: v.accent }}
        aria-hidden
      />
      <div className="flex justify-between items-start gap-4">
        <div className="min-w-0">
          <p className="text-[12px] uppercase tracking-wider text-[var(--text-secondary)] font-medium mb-2">
            {title}
          </p>
          <h3 className="text-[28px] font-mono font-bold text-[var(--text-primary)] truncate">
            {value}
          </h3>
        </div>
        <div
          className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105 dark:[background-color:var(--icon-bg-dark)]"
          style={
            {
              backgroundColor: v.iconBg,
              color: v.iconText,
              ["--icon-bg-dark" as string]: v.iconBgDark,
            } as React.CSSProperties
          }
        >
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 font-semibold px-1.5 py-0.5 rounded-md text-xs",
              trend.isUp
                ? "text-green-700 bg-green-50 dark:text-green-400 dark:bg-green-900/20"
                : "text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-900/20"
            )}
          >
            {trend.isUp ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}
            {trend.value}%
          </span>
          <span className="text-[var(--text-secondary)] ml-2">vs last month</span>
        </div>
      )}
    </div>
  );
}
