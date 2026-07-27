import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type UserRole = "Approver" | "Requester" | "Viewer";

export const USER_ROLES: UserRole[] = ["Approver", "Requester", "Viewer"];

interface AuthContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>("Approver");
  const value = useMemo(() => ({ role, setRole }), [role]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
