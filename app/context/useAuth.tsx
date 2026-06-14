import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { authService } from "../services";
import { tokenStore } from "../services/api";
import { extractValue } from "../services/responseHelpers";

type AuthUser = Record<string, unknown> | null;

type LoginCredentials = {
  email: string;
  password: string;
};

type RegisterPayload = {
  fullName: string;
  username: string;
  email: string;
  password: string;
  phoneNumber: string;
  address?: string;
  role: "FARMER" | "RETAILER" | "ADMIN";
};

type AuthContextValue = {
  user: AuthUser;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  register: (data: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  loading: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = tokenStore.getToken();
    const storedUser = tokenStore.getUser<AuthUser>();

    if (token) {
      if (storedUser) {
        setUser(storedUser);
      }

      authService
        .getProfile()
        .then((res) => {
          const userData = extractValue<any>(res);
          if (userData) {
            tokenStore.setUser(userData);
            setUser(userData);
          }
        })
        .catch(() => {
          tokenStore.clear();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const res = await authService.login(credentials);
    const authData = extractValue<any>(res);

    const accessToken = authData?.accessToken || authData?.token;
    if (!accessToken) {
      throw new Error("Login failed: no token returned");
    }

    tokenStore.setToken(accessToken);

    const profile = await authService.getProfile();
    const userData = extractValue<any>(profile);
    tokenStore.setUser(userData);
    setUser(userData);

    return userData;
  }, []);

  const register = useCallback(async (data: RegisterPayload) => {
    const res = await authService.register(data);
    const userData = extractValue<any>(res);
    return userData;
  }, []);

  const logout = useCallback(async () => {
    const token = tokenStore.getToken();
    tokenStore.clear();
    setUser(null);
    if (token) {
      await authService.logout(token).catch(() => {});
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await authService.getProfile();
      const userData = extractValue<any>(profile);
      tokenStore.setUser(userData);
      setUser(userData);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({ user, login, register, logout, refreshUser, loading }),
    [user, login, register, logout, refreshUser, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
