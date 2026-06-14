import * as React from "react";
import { Menu, Moon, Sun, Globe, Search } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { CommandPalette } from "./CommandPalette";
import { useAuth } from "../context/useAuth";
import { useNotifications } from "../hooks/useNotifications";
import NotificationBell from "./NotificationBell";
export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications(user?.id);
  // Keyboard shortcuts: ⌘K / Ctrl+K to open, Esc to close.
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="h-16 bg-[var(--card-bg)]/80 backdrop-blur-md border-b border-[var(--card-border)] flex items-center justify-between px-4 lg:px-8 z-30 sticky top-0 shadow-sm">
        <div className="flex items-center flex-1 min-w-0">
          <button
            onClick={onMenuClick}
            className="p-2 -ml-2 mr-2 rounded-md lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
          >
            <Menu className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden md:flex items-center gap-2 w-full max-w-xs px-3 py-2 rounded-[10px] bg-gray-100/70 dark:bg-gray-800/60 border border-transparent hover:border-[#16a34a]/40 transition-colors text-left"
          >
            <Search className="w-4 h-4 text-gray-500 dark:text-gray-400 shrink-0" />
            <span className="text-sm text-gray-500 dark:text-gray-400 flex-1 truncate">
              Search crops, orders, bids…
            </span>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile search trigger */}
          <button
            onClick={() => setPaletteOpen(true)}
            className="p-2 rounded-full md:hidden hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Language Switcher */}
          <div className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer text-sm font-medium text-gray-600 dark:text-gray-300">
            <Globe className="w-4 h-4" />
            <span>EN</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          <NotificationBell
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
          />

          {/* Avatar */}
          <div className="flex items-center gap-3 pl-2 sm:pl-4 sm:border-l border-[var(--card-border)]">
            <div className="w-9 h-9 rounded-full bg-[#16a34a] flex items-center justify-center text-white font-semibold text-sm shadow-sm">
              {user?.fullName?.charAt(0) || "RK"}
            </div>
            <div className="hidden sm:block text-sm">
              <p className="font-semibold text-[var(--text-primary)] leading-tight">
                {user?.fullName}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {user?.role}
              </p>
            </div>
          </div>
        </div>
      </header>

      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
    </>
  );
}
