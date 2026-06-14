import * as React from "react";
import { Outlet } from "react-router";

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[var(--page-bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-[960px] min-h-[600px] bg-[var(--card-bg)] rounded-[28px] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-[var(--card-border)]">
        <Outlet />
      </div>
    </div>
  );
}
