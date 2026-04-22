import { FormEvent, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { loginAdmin, useAuth } from "../lib/auth";
import { isAdminUid } from "../lib/firebase";

export default function Login() {
  const { user, loading, isAdmin } = useAuth();
  const [email, setEmail] = useState("jon@jondoesflow.com");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && isAdmin) navigate("/admin", { replace: true });
  }, [loading, user, isAdmin, navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const cred = await loginAdmin(email.trim(), password);
      if (!isAdminUid(cred.user.uid)) {
        setErr("This account is not authorized as an admin.");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Login failed";
      setErr(msg.replace("Firebase: ", ""));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return null;
  if (user && isAdmin) return <Navigate to="/admin" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"
      >
        <h1 className="mb-1 text-3xl font-black text-slate-900">Admin login</h1>
        <p className="mb-6 text-slate-500">Sign in to create icebreakers.</p>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">
            Email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-choice-blue focus:outline-none focus:ring-2 focus:ring-choice-blue/30"
          />
        </label>

        <label className="mb-6 block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">
            Password
          </span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-choice-blue focus:outline-none focus:ring-2 focus:ring-choice-blue/30"
          />
        </label>

        {err && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {err}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-choice-blue py-3 text-center font-bold text-white shadow-md hover:bg-blue-800 disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
