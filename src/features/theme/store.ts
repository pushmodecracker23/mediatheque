import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const ThemeSchema = z.enum(["light", "dark"]);
export type Theme = z.infer<typeof ThemeSchema>;

type ThemeState = {
  theme: Theme;
  toggle: () => void;
};

const PersistedThemeSchema = z.object({ theme: ThemeSchema });

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "light",
      toggle: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
    }),
    {
      name: "mediatheque-theme",
      partialize: (state) => ({ theme: state.theme }),
      merge: (persisted, current) => {
        const result = PersistedThemeSchema.safeParse(persisted);
        return result.success ? { ...current, ...result.data } : current;
      },
    },
  ),
);
