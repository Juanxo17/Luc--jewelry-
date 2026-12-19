import { LoginForm } from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <span className="text-xs tracking-[0.24em] text-muted">LUCÊ · PANEL</span>
        <h1 className="text-[30px] font-light tracking-[-0.02em]">Hola de nuevo</h1>
        <p className="text-[15px] text-muted">Entra para editar tus productos.</p>
      </div>
      <LoginForm />
    </main>
  );
}
