import { memo } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../context/useAuth";

type ProtectedRouteProps = {
  children: React.ReactNode;
  roles?: string[];
};

function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (roles && !roles.includes(String(user.role))) {
    return <Navigate to="/auth/unauthorized" replace />;
  }

  return <>{children}</>;
}

export default memo(ProtectedRoute);
