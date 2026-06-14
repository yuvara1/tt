import * as React from "react";
import { Link, useLocation } from "react-router";
import { cn } from "./ui/Button";
import { LayoutDashboard, Wheat, Gavel, ShoppingBag, Users, Wallet, LogOut, Settings } from "lucide-react";

interface SidebarProps {
  role: "farmer" | "retailer" | "admin";
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function Sidebar({ role, isOpen, setIsOpen }: SidebarProps) {
  const location = useLocation();

  const getLinks = () => {
    switch (role) {
      case "farmer":
        return [
          { name: "Dashboard", path: "/farmer", icon: LayoutDashboard },
          { name: "My Crops", path: "/farmer/crops", icon: Wheat },
          { name: "Bids Received", path: "/farmer/bids", icon: Gavel },
          { name: "Orders", path: "/farmer/orders", icon: ShoppingBag },
          { name: "Settings", path: "/farmer/settings", icon: Settings },
        ];
      case "retailer":
        return [
          { name: "Dashboard", path: "/retailer", icon: LayoutDashboard },
          { name: "Marketplace", path: "/retailer/marketplace", icon: Wheat },
          { name: "My Bids", path: "/retailer/bids", icon: Gavel },
          { name: "My Orders", path: "/retailer/orders", icon: ShoppingBag },
          { name: "Settings", path: "/retailer/settings", icon: Settings },
        ];
      case "admin":
        return [
          { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
          { name: "Users", path: "/admin/users", icon: Users },
          { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
          { name: "Payments", path: "/admin/payments", icon: Wallet },
          { name: "Settings", path: "/admin/settings", icon: Settings },
        ];
    }
  };

  const links = getLinks();
  const roleLabel = role === "farmer" ? "FARMER PANEL" : role === "retailer" ? "RETAILER PANEL" : "ADMIN PANEL";

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-[#052e16] dark:bg-[#020d07] text-white shadow-[var(--shadow-sidebar)] transform transition-transform duration-300 lg:translate-x-0 lg:static flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-[#14532d]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#16a34a] rounded-lg flex items-center justify-center">
              <Wheat className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">KrishiSetu</span>
          </div>
        </div>

        <div className="px-6 py-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#16a34a] font-bold mb-4">
            {roleLabel}
          </p>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#052e16] dark:focus-visible:ring-offset-[#020d07]",
                    isActive
                      ? "bg-[#16a34a] text-white shadow-[0_4px_12px_rgba(22,163,74,0.35)]"
                      : "text-gray-300/90 hover:bg-[#14532d] hover:text-white"
                  )}
                >
                  {isActive && (
                    <span className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-white" aria-hidden />
                  )}
                  <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-white" : "text-gray-400 group-hover:text-white")} />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-[#14532d]">
          <Link 
            to="/auth/login"
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-[#14532d] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#052e16] dark:focus-visible:ring-offset-[#020d07]"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </Link>
        </div>
      </div>
    </>
  );
}
