import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ensureAnonymous } from "../lib/auth";
import { joinSession, lookupSessionByCode } from "../lib/session";

export default function Join() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(params.get("code")?.toUpperCase() ?? "");
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = params.get("code");
    if (c) setCode(c.toUpperCase());
  }, [params]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    if (!cleanCode || !cleanName) {
      setErr("Enter a code and your name.");
      return;
    }
    setBusy(true);
    try {
      const found = await lookupSessionByCode(cleanCode);
      if (!found) {
        setErr("No game found for that code.");
        return;
      }
      const u = await ensureAnonymous();
      await joinSession(found.id, u.uid, cleanName);
      navigate(`/play/${found.id}`);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to join");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-choice-blue to-blue-900 px-6 text-white">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl bg-white p-8 text-slate-900 shadow-2xl"
      >
        <h1 className="mb-1 text-3xl font-black">Join the icebreaker</h1>
        <p className="mb-6 text-slate-500">
          Enter the game code shown on the host's screen.
        </p>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">
            Game code
          </span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={8}
            placeholder="ABC123"
            className="w-full rounded-lg border border-slate-300 px-3 py-3 text-center font-mono text-2xl font-black tracking-[0.3em] focus:border-choice-blue focus:outline-none focus:ring-2 focus:ring-choice-blue/30"
          />
        </label>

        <label className="mb-6 block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">
            Your name
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            placeholder="e.g. Alex"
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
          {busy ? "Joining…" : "Join"}
        </button>
      </form>
    </div>
  );
}
