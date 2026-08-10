import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types";
import { apiRequest } from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  switchDemoAccount: (role: "CITIZEN" | "OFFICIAL" | "ADMIN") => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("civicai_token"));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const u = await apiRequest<User>("/auth/me");
        setUser(u);
      } catch (err) {
        console.error("Failed to fetch user profile", err);
        localStorage.removeItem("civicai_token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await apiRequest<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    localStorage.setItem("civicai_token", res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    return res.user;
  };

  const register = async (name: string, email: string, password: string): Promise<User> => {
    const res = await apiRequest<{ access_token: string; user: User }>("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    localStorage.setItem("civicai_token", res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem("civicai_token");
    setToken(null);
    setUser(null);
  };

  const switchDemoAccount = async (role: "CITIZEN" | "OFFICIAL" | "ADMIN"): Promise<User> => {
    const emailMap = {
      CITIZEN: "citizen@civicai.demo",
      OFFICIAL: "official@civicai.demo",
      ADMIN: "admin@civicai.demo",
    };
    return await login(emailMap[role], "CivicAI@123");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout, switchDemoAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
