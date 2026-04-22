import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { newBlankQuestion, updateQuiz, useQuiz } from "../lib/quiz";
import { startSession } from "../lib/session";
import type { Question } from "../lib/types";
import Loading from "../components/Loading";

export default function QuizEditor() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const quiz = useQuiz(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    if (quiz) {
      setTitle(quiz.title);
      setQuestions(quiz.questions ?? []);
    }
  }, [quiz?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (quiz === undefined) return <Loading />;
  if (quiz === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Quiz not found.</p>
        <Link className="text-choice-blue underline" to="/admin">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const canSave = title.trim().length > 0;

  async function onSave() {
    if (!id) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateQuiz(id, { title: title.trim(), questions });
      setSaveMsg("Saved");
      setTimeout(() => setSaveMsg(null), 1500);
    } catch (e: unknown) {
      setSaveMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onLaunch() {
    if (!user || !id) return;
    if (questions.length === 0) {
      alert("Add at least one question.");
      return;
    }
    await updateQuiz(id, { title: title.trim(), questions });
    const sid = await startSession(user.uid, id, title.trim(), questions);
    navigate(`/host/${sid}`);
  }

  function updateQuestion(idx: number, patch: Partial<Question>) {
    setQuestions((qs) => qs.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  }

  function updateOption(idx: number, optIdx: number, value: string) {
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === idx
          ? { ...q, options: q.options.map((o, j) => (j === optIdx ? value : o)) }
          : q,
      ),
    );
  }

  function removeQuestion(idx: number) {
    setQuestions((qs) => qs.filter((_, i) => i !== idx));
  }

  function addQuestion() {
    setQuestions((qs) => [...qs, newBlankQuestion()]);
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <Link to="/admin" className="text-slate-500 hover:text-slate-700">
          ← Back
        </Link>
        <div className="flex items-center gap-3">
          {saveMsg && (
            <span className="text-sm text-slate-500">{saveMsg}</span>
          )}
          <button
            type="button"
            disabled={!canSave || saving}
            onClick={onSave}
            className="rounded-full bg-slate-200 px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-300 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={onLaunch}
            className="rounded-full bg-choice-green px-4 py-1.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Start session
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        <label className="mb-6 block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">
            Quiz title
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Icebreaker title"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-lg font-semibold focus:border-choice-blue focus:outline-none focus:ring-2 focus:ring-choice-blue/30"
          />
        </label>

        <ol className="space-y-5">
          {questions.map((q, idx) => (
            <li
              key={q.id}
              className="rounded-2xl bg-white p-5 shadow"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                  Question {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeQuestion(idx)}
                  className="text-sm font-semibold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>

              <textarea
                value={q.text}
                onChange={(e) => updateQuestion(idx, { text: e.target.value })}
                placeholder="Type your question"
                rows={2}
                className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-choice-blue focus:outline-none focus:ring-2 focus:ring-choice-blue/30"
              />

              <div className="mb-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                      q.correctIndex === optIdx
                        ? "border-choice-green bg-green-50"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctIndex === optIdx}
                      onChange={() => updateQuestion(idx, { correctIndex: optIdx })}
                    />
                    <input
                      value={opt}
                      onChange={(e) =>
                        updateOption(idx, optIdx, e.target.value)
                      }
                      placeholder={`Option ${optIdx + 1}`}
                      className="flex-1 bg-transparent focus:outline-none"
                    />
                  </label>
                ))}
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span>Time limit</span>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={q.timeLimitSec}
                  onChange={(e) =>
                    updateQuestion(idx, {
                      timeLimitSec: Math.max(
                        5,
                        Math.min(120, Number(e.target.value) || 20),
                      ),
                    })
                  }
                  className="w-20 rounded-lg border border-slate-300 px-2 py-1"
                />
                <span>seconds</span>
              </div>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={addQuestion}
          className="mt-6 w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-5 text-base font-semibold text-slate-600 hover:border-choice-blue hover:text-choice-blue"
        >
          + Add question
        </button>
      </main>
    </div>
  );
}
