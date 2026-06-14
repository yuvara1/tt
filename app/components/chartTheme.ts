import { useTheme } from "../context/ThemeContext";

/**
 * Theme-aware styling tokens for Recharts so charts stay legible in both
 * light and dark mode. Without this the default white tooltip and the
 * hard-coded grid stroke disappear against the dark surface.
 */
export function useChartTheme() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return {
    isDark,
    gridStroke: isDark ? "#334155" : "#e2e8f0",
    tickColor: isDark ? "#94a3b8" : "#64748b",
    cursorFill: isDark ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.04)",
    tooltipStyle: {
      borderRadius: "10px",
      border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
      color: isDark ? "#f8fafc" : "#0f172a",
    } as React.CSSProperties,
    tooltipItemStyle: { color: isDark ? "#f8fafc" : "#0f172a" } as React.CSSProperties,
    tooltipLabelStyle: {
      color: isDark ? "#94a3b8" : "#64748b",
      fontWeight: 600,
      marginBottom: 4,
    } as React.CSSProperties,
    dotStroke: isDark ? "#1e293b" : "#ffffff",
  };
}
