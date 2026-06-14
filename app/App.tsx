import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "sonner";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/useAuth";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

// Register all community features for ag-grid
ModuleRegistry.registerModules([AllCommunityModule]);

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors closeButton duration={3000} />
      </AuthProvider>
    </ThemeProvider>
  );
}
