import { Link, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import QrShare from "../components/QrShare";
import Timer from "../components/Timer";
import {
  advanceToQuestion,
  beginFirstQuestion,
  finishSession,
  revealCurrent,
  useAnswersForQuestion,
  usePlayers,
  useSession,
} from "../lib/session";

export default function HostSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const session = useSession(sessionId);
  const players = usePlayers(sessionId);

  if (session === undefined) return <Loading />;
  if (session === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Session not found.</p>
        <Link className="text-choice-blue underline" to="/admin">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const questions = session.questions ?? [];
  const current = questions[session.currentQuestionIndex];

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="flex items-center justify-between px-6 py-4">
        <Link to="/admin" className="text-sm text-slate-300 hover:text-white">
          ← Back
        </Link>
        <div className="text-sm text-slate-300">
          {session.quizTitle} · {players.length} player
          {players.length === 1 ? "" : "s"}
        </div>
      </header>

      {session.status === "lobby" && (
        <LobbyView
          code={session.code}
          sessionId={session.id}
          players={players.map((p) => p.name)}
          canStart={questions.length > 0}
        />
      )}

      {session.status === "question" && current && (
        <QuestionView
          key={current.id}
          sessionId={session.id}
          question={current}
          startedAt={session.currentQuestionStartedAt}
        />
      )}

      {session.status === "reveal" && current && (
        <RevealView
          sessionId={session.id}
          questionIndex={session.currentQuestionIndex}
          totalQuestions={questions.length}
        />
      )}

      {session.status === "finished" && (
        <LeaderboardView
          players={[...players].sort((a, b) => b.score - a.score)}
        />
      )}
    </div>
  );
}

function LobbyView({
  code,
  sessionId,
  players,
  canStart,
}: {
  code: string;
  sessionId: string;
  players: string[];
  canStart: boolean;
}) {
  const joinUrl = `${window.location.origin}/join?code=${code}`;
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-stretch gap-8 px-6 py-10 md:flex-row">
      <div className="flex-1">
        <QrShare code={code} joinUrl={joinUrl} />
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={!canStart}
            onClick={() => beginFirstQuestion(sessionId)}
            className="rounded-full bg-choice-green px-8 py-3 text-lg font-bold text-white shadow-lg hover:bg-green-700 disabled:opacity-50"
          >
            Start game
          </button>
        </div>
      </div>

      <div className="flex-1 rounded-3xl bg-slate-800 p-6">
        <h2 className="mb-3 text-2xl font-black">
          Players in lobby ({players.length})
        </h2>
        {players.length === 0 ? (
          <p className="text-slate-400">
            Waiting for people to join with the code above…
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {players.map((n) => (
              <li
                key={n}
                className="rounded-full bg-choice-blue px-4 py-1.5 text-sm font-semibold"
              >
                {n}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function QuestionView({
  sessionId,
  question,
  startedAt,
}: {
  sessionId: string;
  question: {
    id: string;
    text: string;
    options: string[];
    correctIndex: number;
    timeLimitSec: number;
  };
  startedAt: import("firebase/firestore").Timestamp | null;
}) {
  const answers = useAnswersForQuestion(sessionId, question.id);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <Timer startedAt={startedAt} durationSec={question.timeLimitSec} />
      <h2 className="mt-6 text-center text-4xl font-black">{question.text}</h2>
      <p className="mt-3 text-center text-slate-400">
        {answers.length} answer{answers.length === 1 ? "" : "s"} received
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {question.options.map((opt, i) => (
          <div
            key={i}
            className="rounded-2xl bg-slate-800 p-5 text-lg font-bold"
          >
            <span className="mr-3 text-2xl">{["▲", "◆", "●", "■"][i]}</span>
            {opt || <span className="text-slate-500">—</span>}
          </div>
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <button
          type="button"
          onClick={() => revealCurrent(sessionId)}
          className="rounded-full bg-white px-8 py-3 text-lg font-bold text-slate-900 hover:bg-slate-200"
        >
          Reveal answer
        </button>
      </div>
    </div>
  );
}

function RevealView({
  sessionId,
  questionIndex,
  totalQuestions,
}: {
  sessionId: string;
  questionIndex: number;
  totalQuestions: number;
}) {
  const session = useSession(sessionId);
  const players = usePlayers(sessionId);
  const current = session?.questions?.[questionIndex];
  const answers = useAnswersForQuestion(sessionId, current?.id);

  if (!current) return null;

  const counts = current.options.map(
    (_, i) => answers.filter((a) => a.optionIndex === i).length,
  );
  const max = Math.max(1, ...counts);

  const isLast = questionIndex >= totalQuestions - 1;

  const top = [...players].sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 text-center">
        <div className="mb-2 text-sm uppercase tracking-widest text-slate-400">
          Question {questionIndex + 1} of {totalQuestions}
        </div>
        <h2 className="text-3xl font-black">{current.text}</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {current.options.map((opt, i) => {
          const isCorrect = i === current.correctIndex;
          const color = [
            "bg-choice-red",
            "bg-choice-blue",
            "bg-choice-yellow",
            "bg-choice-green",
          ][i];
          return (
            <div
              key={i}
              className={[
                "rounded-2xl p-4",
                color,
                isCorrect ? "ring-4 ring-white" : "opacity-80",
              ].join(" ")}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xl font-bold">
                  {["▲", "◆", "●", "■"][i]} {opt}
                </span>
                <span className="text-lg font-bold">{counts[i]}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-black/30">
                <div
                  className="h-full bg-white"
                  style={{ width: `${(counts[i] / max) * 100}%` }}
                />
              </div>
              {isCorrect && (
                <div className="mt-2 text-sm font-bold uppercase tracking-wide">
                  Correct answer
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 rounded-3xl bg-slate-800 p-6">
        <h3 className="mb-3 text-xl font-black">Top 5 so far</h3>
        <ol className="space-y-2">
          {top.map((p, i) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-lg bg-slate-700 px-4 py-2"
            >
              <span className="font-semibold">
                {i + 1}. {p.name}
              </span>
              <span className="font-mono font-bold">{p.score}</span>
            </li>
          ))}
          {top.length === 0 && (
            <li className="text-slate-400">No scores yet.</li>
          )}
        </ol>
      </div>

      <div className="mt-10 flex justify-center">
        {isLast ? (
          <button
            type="button"
            onClick={() => finishSession(sessionId)}
            className="rounded-full bg-choice-green px-8 py-3 text-lg font-bold text-white hover:bg-green-700"
          >
            Show final leaderboard
          </button>
        ) : (
          <button
            type="button"
            onClick={() => advanceToQuestion(sessionId, questionIndex + 1)}
            className="rounded-full bg-white px-8 py-3 text-lg font-bold text-slate-900 hover:bg-slate-200"
          >
            Next question
          </button>
        )}
      </div>
    </div>
  );
}

function LeaderboardView({
  players,
}: {
  players: { id: string; name: string; score: number }[];
}) {
  const podium = players.slice(0, 3);
  const rest = players.slice(3);
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h2 className="mb-10 text-center text-5xl font-black">Final scores</h2>

      <div className="mb-10 grid grid-cols-3 gap-4">
        {[1, 0, 2].map((idx, col) => {
          const p = podium[idx];
          const heights = ["h-28", "h-40", "h-20"];
          const medals = ["🥈", "🥇", "🥉"];
          const colors = ["bg-slate-400", "bg-yellow-400", "bg-amber-700"];
          return (
            <div key={col} className="flex flex-col items-center justify-end">
              {p && (
                <>
                  <div className="text-4xl">{medals[col]}</div>
                  <div className="mt-1 text-lg font-bold">{p.name}</div>
                  <div className="text-sm text-slate-300">{p.score}</div>
                </>
              )}
              <div
                className={`mt-2 w-full rounded-t-xl ${colors[col]} ${heights[col]}`}
              />
            </div>
          );
        })}
      </div>

      <ol className="space-y-2">
        {rest.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-2"
          >
            <span className="font-semibold">
              {i + 4}. {p.name}
            </span>
            <span className="font-mono font-bold">{p.score}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
