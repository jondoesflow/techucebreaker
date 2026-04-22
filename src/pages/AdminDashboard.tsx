import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout, useAuth } from "../lib/auth";
import { createQuiz, deleteQuiz, useQuizzes } from "../lib/quiz";
import { startSession } from "../lib/session";

export default function AdminDashboard() {
  const { user } = useAuth();
  const quizzes = useQuizzes(user?.uid ?? null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function onCreate() {
    if (!user) return;
    setBusy(true);
    try {
      const id = await createQuiz(user.uid, "Untitled icebreaker");
      navigate(`/admin/quizzes/${id}`);
    } finally {
      setBusy(false);
    }
  }

  async function onLaunch(quizId: string, title: string, questions: any[]) {
    if (!user) return;
    if (!questions || questions.length === 0) {
      alert("Add at least one question before launching.");
      return;
    }
    setBusy(true);
    try {
      const sid = await startSession(user.uid, quizId, title, questions);
      navigate(`/host/${sid}`);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this quiz?")) return;
    await deleteQuiz(id);
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <Link to="/" className="text-xl font-black text-choice-blue">
          Techucebreaker
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-slate-500 sm:inline">
            {user?.email}
          </span>
          <button
            type="button"
            onClick={() => logout()}
            className="rounded-full bg-slate-200 px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-300"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-black text-slate-900">Your quizzes</h1>
          <button
            type="button"
            disabled={busy}
            onClick={onCreate}
            className="rounded-full bg-choice-blue px-5 py-2.5 font-bold text-white shadow hover:bg-blue-800 disabled:opacity-60"
          >
            + New quiz
          </button>
        </div>

        {quizzes === null && (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow">
            Loading…
          </div>
        )}

        {quizzes && quizzes.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center shadow">
            <p className="mb-2 text-lg font-semibold text-slate-700">
              No quizzes yet.
            </p>
            <p className="text-slate-500">
              Click <b>+ New quiz</b> to create your first icebreaker.
            </p>
          </div>
        )}

        <ul className="space-y-3">
          {quizzes?.map((q) => (
            <li
              key={q.id}
              className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="text-lg font-bold text-slate-900">{q.title}</div>
                <div className="text-sm text-slate-500">
                  {q.questions?.length ?? 0} question
                  {(q.questions?.length ?? 0) === 1 ? "" : "s"}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/admin/quizzes/${q.id}`}
                  className="rounded-full bg-slate-200 px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onLaunch(q.id, q.title, q.questions ?? [])}
                  className="rounded-full bg-choice-green px-4 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  Start session
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(q.id)}
                  className="rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
