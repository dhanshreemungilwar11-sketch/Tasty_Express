import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler, tokenStore } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // True until we've checked whether a saved token is still valid,
  // so protected pages don't flash the login screen on reload.
  const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.set(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    api("/auth/me")
      .then(({ user }) => setUser(user))
      .catch(() => logout())
      .finally(() => setChecking(false));
  }, [logout]);

  const startSession = useCallback(({ token, user }) => {
    tokenStore.set(token);
    setUser(user);
    return user;
  }, []);

  const login = useCallback(
    (email, password) => api("/auth/login", { method: "POST", body: { email, password } }).then(startSession),
    [startSession]
  );

  const register = useCallback(
    (name, email, password) =>
      api("/auth/register", { method: "POST", body: { name, email, password } }).then(startSession),
    [startSession]
  );

  const value = useMemo(
    () => ({ user, checking, isAdmin: user?.role === "admin", login, register, logout, setUser }),
    [user, checking, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
