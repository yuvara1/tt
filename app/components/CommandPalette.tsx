import * as React from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router";
import {
  Search,
  LayoutDashboard,
  Wheat,
  Gavel,
  ShoppingBag,
  Users,
  Wallet,
  Settings,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";

interface CommandItem {
  label: string;
  path: string;
  icon: React.ElementType;
  keywords?: string;
}

const NAV_ITEMS: { group: string; items: CommandItem[] }[] = [
  {
    group: "Farmer",
    items: [
      { label: "Farmer Dashboard", path: "/farmer", icon: LayoutDashboard },
      { label: "My Crops", path: "/farmer/crops", icon: Wheat, keywords: "listings produce" },
      { label: "Bids Received", path: "/farmer/bids", icon: Gavel, keywords: "offers" },
      { label: "Farmer Orders", path: "/farmer/orders", icon: ShoppingBag },
    ],
  },
  {
    group: "Retailer",
    items: [
      { label: "Retailer Dashboard", path: "/retailer", icon: LayoutDashboard },
      { label: "Marketplace", path: "/retailer/marketplace", icon: Wheat, keywords: "browse buy" },
      { label: "My Bids", path: "/retailer/bids", icon: Gavel },
      { label: "Retailer Orders", path: "/retailer/orders", icon: ShoppingBag },
    ],
  },
  {
    group: "Admin",
    items: [
      { label: "Admin Dashboard", path: "/admin", icon: LayoutDashboard },
      { label: "Users", path: "/admin/users", icon: Users },
      { label: "Admin Orders", path: "/admin/orders", icon: ShoppingBag },
      { label: "Payments", path: "/admin/payments", icon: Wallet, keywords: "razorpay transactions" },
    ],
  },
];

interface CommandPaletteProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function CommandPalette({ open, setOpen }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[12vh]">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-hidden
      />

      {/* Panel */}
      <Command
        label="Command palette"
        loop
        className="relative w-full max-w-xl overflow-hidden rounded-[14px] border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--shadow-modal)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--card-border)] px-4">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          <Command.Input
            autoFocus
            placeholder="Search crops, orders, bids…"
            className="h-12 w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-gray-400"
          />
          <kbd className="hidden sm:inline-flex items-center rounded-md border border-[var(--card-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
            ESC
          </kbd>
        </div>

        <Command.List className="max-h-[360px] overflow-y-auto p-2">
          <Command.Empty className="py-8 text-center text-sm text-[var(--text-secondary)]">
            No results found.
          </Command.Empty>

          {NAV_ITEMS.map((section) => (
            <Command.Group
              key={section.group}
              heading={section.group}
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--text-secondary)]"
            >
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.path}
                    value={`${item.label} ${item.keywords ?? ""}`}
                    onSelect={() => go(item.path)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-[var(--text-primary)] data-[selected=true]:bg-[#f0fdf4] data-[selected=true]:text-[#15803d] dark:data-[selected=true]:bg-[#14532d]/40 dark:data-[selected=true]:text-green-300"
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Command.Item>
                );
              })}
            </Command.Group>
          ))}

          <Command.Group
            heading="Actions"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--text-secondary)]"
          >
            <Command.Item
              value="profile settings account"
              onSelect={() => go("/farmer/settings")}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-[var(--text-primary)] data-[selected=true]:bg-[#f0fdf4] data-[selected=true]:text-[#15803d] dark:data-[selected=true]:bg-[#14532d]/40 dark:data-[selected=true]:text-green-300"
            >
              <Settings className="h-4 w-4 shrink-0" />
              Profile Settings
            </Command.Item>
            <Command.Item
              value="toggle theme dark light mode"
              onSelect={() => {
                toggleTheme();
                setOpen(false);
              }}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-[var(--text-primary)] data-[selected=true]:bg-[#f0fdf4] data-[selected=true]:text-[#15803d] dark:data-[selected=true]:bg-[#14532d]/40 dark:data-[selected=true]:text-green-300"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
              Toggle {theme === "dark" ? "Light" : "Dark"} Mode
            </Command.Item>
            <Command.Item
              value="logout sign out"
              onSelect={() => go("/auth/login")}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-[#b91c1c] data-[selected=true]:bg-[#fee2e2] dark:data-[selected=true]:bg-red-900/20"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Logout
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
