import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import api from "../services/api";
import { toast } from "sonner";

export interface User {
  id: string;
  name: string;
  email: string;
  credits: number;
  avatar?: string;
  bio?: string;
  skills?: any[];
  isAdmin?: boolean;
  hasPassword?: boolean;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<void>;
  signup: (userData: any) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return null;
    }
    try {
      const response = await api.get("/users/profile");
      if (response.data.success) {
        setUser(response.data.data);
        return response.data.data;
      }
      localStorage.removeItem("token");
      setUser(null);
      return null;
    } catch (error) {
      console.error("Auth check failed", error);
      localStorage.removeItem("token");
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = async (credentials: any) => {
    try {
      const response = await api.post("/auth/login", credentials);
      if (response.data.success) {
        localStorage.setItem("token", response.data.data.token);
        setUser(response.data.data.user);
        toast.success("Logged in");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Login failed");
      throw error;
    }
  };

  const signup = async (userData: any) => {
    try {
      const response = await api.post("/auth/register", userData);
      if (response.data.success) {
        const { token, user: newUser } = response.data.data;
        if (token) {
          localStorage.setItem("token", token);
        }
        if (newUser) {
          setUser({ ...newUser, hasPassword: true });
        }
        toast.success("Account created — 60 starting credits added");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Signup failed");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    toast.info("Logged out");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
