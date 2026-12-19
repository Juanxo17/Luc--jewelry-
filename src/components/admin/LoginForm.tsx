"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        Contraseña
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="h-12 rounded-xl border border-line-strong bg-paper px-4 text-base text-ink outline-none focus:border-ink"
        />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-[52px] rounded-full bg-ink text-[15px] font-medium text-paper disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
