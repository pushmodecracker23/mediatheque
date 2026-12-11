import { Navigate, Outlet, useLocation } from "react-router";
import type { User } from "../api";
import { useAuthStore } from "../store";

type RequireAuthProps = {
  role?: User["role"];
};

/** Layout des routes privées : connexion obligatoire, et éventuellement un rôle. */
export function RequireAuth({ role }: RequireAuthProps) {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/catalogue" replace />;
  }
  return <Outlet />;
}
