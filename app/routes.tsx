import { createBrowserRouter, Navigate } from "react-router";
import { AuthLayout } from "./layouts/AuthLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Auth
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { ForgotPassword } from "./pages/auth/ForgotPassword";
import { Unauthorized } from "./pages/auth/Unauthorized";

// Farmer
import { FarmerDashboard } from "./pages/farmer/FarmerDashboard";
import { FarmerCrops } from "./pages/farmer/FarmerCrops";
import { FarmerBids } from "./pages/farmer/FarmerBids";
import { FarmerOrders } from "./pages/farmer/FarmerOrders";

// Retailer
import { RetailerDashboard } from "./pages/retailer/RetailerDashboard";
import { RetailerMarketplace } from "./pages/retailer/RetailerMarketplace";
import { RetailerBids } from "./pages/retailer/RetailerBids";
import { RetailerOrders } from "./pages/retailer/RetailerOrders";

// Admin
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { AdminPayments } from "./pages/admin/AdminPayments";

// Settings
import { ProfileSettings } from "./pages/shared/ProfileSettings";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/auth/login" replace />,
  },
  {
    path: "/unauthorized",
    element: <Unauthorized />,
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
    ],
  },
  {
    path: "/farmer",
    element: (
      <ProtectedRoute roles={["FARMER"]}>
        <DashboardLayout role="farmer" />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <FarmerDashboard /> },
      { path: "crops", element: <FarmerCrops /> },
      { path: "bids", element: <FarmerBids /> },
      { path: "orders", element: <FarmerOrders /> },
      { path: "settings", element: <ProfileSettings /> },
    ],
  },
  {
    path: "/retailer",
    element: (
      <ProtectedRoute roles={["RETAILER", "BUYER"]}>
        <DashboardLayout role="retailer" />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <RetailerDashboard /> },
      { path: "marketplace", element: <RetailerMarketplace /> },
      { path: "bids", element: <RetailerBids /> },
      { path: "orders", element: <RetailerOrders /> },
      { path: "settings", element: <ProfileSettings /> },
    ],
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute roles={["ADMIN"]}>
        <DashboardLayout role="admin" />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "users", element: <AdminUsers /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "payments", element: <AdminPayments /> },
      { path: "settings", element: <ProfileSettings /> },
    ],
  },
]);
