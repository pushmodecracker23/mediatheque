import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/Field";
import { Panel } from "@/shared/ui/Panel";
import { login } from "../api";
import { useAuthStore } from "../store";

type LoginState = { error: string | null; email: string };

const INITIAL_STATE: LoginState = { error: null, email: "" };

/** redirect est une donnée externe : seul un chemin interne est accepté. */
function safeRedirect(value: string | null): string {
  return value !== null && value.startsWith("/") && !value.startsWith("//") ? value : "/catalogue";
}

export function LoginPage() {
  const loginToStore = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));

  const [state, formAction] = useActionState(
    async (_previous: LoginState, formData: FormData): Promise<LoginState> => {
      const email = String(formData.get("email") ?? "");
      const password = String(formData.get("password") ?? "");
      try {
        const user = await login(email, password);
        loginToStore(user);
        await navigate(redirect, { replace: true });
        return { error: null, email };
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) {
          return { error: "E-mail ou mot de passe incorrect.", email };
        }
        return { error: "La connexion a échoué, réessayez.", email };
      }
    },
    INITIAL_STATE,
  );

  return (
    <Panel title="Connexion">
      <form action={formAction} className="grid max-w-sm gap-4">
        <Field
          label="E-mail"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email}
        />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" />
        {state.error && (
          <p role="alert" className="text-destructive text-sm font-medium">
            {state.error}
          </p>
        )}
        <SubmitButton />
      </form>
    </Panel>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-fit">
      {pending ? "Connexion…" : "Se connecter"}
    </Button>
  );
}
