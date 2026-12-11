import { Link } from "react-router";
import { Button } from "@/shared/ui/button";
import { useAuthStore } from "../store";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  if (!user) {
    return (
      <Link to="/login" className="text-sm font-medium underline-offset-4 hover:underline">
        Se connecter
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2 text-sm">
      <span>{user.name}</span>
      <Button variant="ghost" size="sm" onClick={logout}>
        Se déconnecter
      </Button>
    </div>
  );
}
