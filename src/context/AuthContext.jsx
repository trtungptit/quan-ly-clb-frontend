import { createContext, useContext, useState } from "react";
import { getStorage, setStorage } from "../utils/storage";
import { STORAGE_KEYS } from "../constants/storageKeys";

const AuthContext = createContext(null);

function getStoredAccount() {
  const currentUser = getStorage(STORAGE_KEYS.CURRENT_USER, null);
  if (currentUser) return currentUser;
  // Fallback cho key cũ
  const oldAccount = getStorage("account", null);
  return oldAccount;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(getStoredAccount);

  const isAuthenticated = currentUser !== null;

  const login = (account) => {
    setStorage(STORAGE_KEYS.CURRENT_USER, account);
    setStorage("account", account); // keep backward-compat
    setCurrentUser(account);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem("account");
    localStorage.removeItem("token");
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error("useAuth() phải được dùng bên trong <AuthProvider>");
  }
  return ctx;
}
