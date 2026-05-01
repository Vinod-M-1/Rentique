import { useEffect, useMemo, useState } from "react";
import api from "../api/client";

import { AuthContext } from "./authContextInstance";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("cloth_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
      } catch {
        localStorage.removeItem("cloth_token");
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = (payload) => {
    localStorage.setItem("cloth_token", payload.token);
    setUser(payload.user);
  };

  const logout = () => {
    localStorage.removeItem("cloth_token");
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
