import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle, useThemeStore } from "@/features/theme";
import { cn } from "cn";
import { Toaster } from "@/shared/ui/sonner";
import { Spinner } from "@/shared/ui/Spinner";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-muted",
    isActive ? "font-semibold text-foreground underline underline-offset-4" : "text-muted-foreground",
  );
}

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);
  const theme = useThemeStore((state) => state.theme);

  return (
    <div className="min-h-screen">
      {navigation.state === "loading" && (
        <div role="progressbar" aria-label="Chargement de la page" className="fixed inset-x-0 top-0 z-50 h-0.5 bg-primary" />
      )}
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <Link to="/" className="text-lg font-bold">
            Médiathèque
          </Link>
          <nav aria-label="Navigation principale" className="flex flex-1 flex-wrap items-center gap-1">
            <NavLink to="/catalogue" className={navLinkClass}>
              Catalogue
            </NavLink>
            <NavLink to="/nouveautes" className={navLinkClass}>
              Nouveautés
            </NavLink>
            {user && (
              <NavLink to="/emprunts" className={navLinkClass}>
                Mes emprunts <LoanCount userId={user.id} />
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Administration
              </NavLink>
            )}
          </nav>
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
      <Toaster theme={theme} position="bottom-right" />
    </div>
  );
}
