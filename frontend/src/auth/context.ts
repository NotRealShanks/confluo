import { createContext, useContext } from "react";
import type { User } from "../api/types";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

export type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  sessionEndedReason?: string | null;
  clearSessionEndedReason?: () => void;
  // Resolves to true when the token produced a signed-in user
  signIn: (token: string, knownUser?: User) => Promise<boolean>;
  signOut: () => void | Promise<void>;
  updateUser: (user: User) => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return value;
}
