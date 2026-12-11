import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type User, UserSchema } from "./api";

type AuthState = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
};

// Le localStorage est une donnée externe : n'importe qui (l'utilisateur, une extension, un script) peut y écrire.
const PersistedAuthSchema = z.object({ user: UserSchema.nullable() });

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: "mediatheque-auth",
      partialize: (state) => ({ user: state.user }),
      merge: (persisted, current) => {
        const result = PersistedAuthSchema.safeParse(persisted);
        return result.success ? { ...current, ...result.data } : current;
      },
    },
  ),
);

/** L'utilisateur connecté, dans une page protégée par RequireAuth. */
export function useCurrentUser(): User {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("Cette page demande un utilisateur connecté.");
  return user;
}
