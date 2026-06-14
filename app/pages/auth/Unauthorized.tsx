import { Link } from "react-router";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export function Unauthorized() {
  return (
    <div className="w-full bg-[var(--card-bg)] p-8 flex items-center justify-center min-h-[600px]">
      <div className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-[28px] shadow-2xl border border-[var(--card-border)] p-10 text-center">
        <ShieldAlert className="mx-auto h-16 w-16 text-amber-500" />
        <h1 className="mt-6 text-3xl font-display font-bold text-[var(--text-primary)]">
          Access denied
        </h1>
        <p className="mt-4 text-[var(--text-secondary)]">
          You do not have permission to view this page. Please contact your
          administrator if you believe this is an error.
        </p>
        <Link
          to="/auth/login"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go back to login
        </Link>
      </div>
    </div>
  );
}
