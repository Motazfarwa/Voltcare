import { createContext, useContext, useEffect, useState } from "react";
import { api, auth } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!auth.token) { setReady(true); return; }
    api.me().then(setUser).catch(() => auth.set(null)).finally(() => setReady(true));
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    auth.set(res.access_token);
    setUser(res.user);
  };
  const logout = () => { auth.set(null); setUser(null); };

  return <AuthContext.Provider value={{ user, ready, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
