import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import AnswerButton from "../components/AnswerButton";
import Loading from "../components/Loading";
import Timer from "../components/Timer";
import { ensureAnonymous, useAuth } from "../lib/auth";
import { computePoints } from "../lib/scoring";
import { submitAnswer, usePlayers, useSession } from "../lib/session";

export default function Play() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user, loading } = useAuth();
  const session = useSession(sessionId);
  const players = usePlayers(sessionId);

  useEffect(() => {
    if (!loading && !user) ensureAnonymous();
  }, [loading, user]);

  const me = useMemo(
    () => players.find((p) => p.id === user?.uid),
    [players, user?.uid],
  );

  const current =
    session?.questions?.[session.currentQuestionIndex] ?? undefined;

  const [submittedFor, setSubmittedFor] = useState<{
    qid: string;
    choice: number;
    points: number;
  } | null>(null);

  // Reset submission state whenever the current question changes.
  useEffect(() => {
    if (!current) return;
    setSubmittedFor((prev) => (prev && prev.qid !== current.id ? null : prev));
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading || !user || session === undefined) return <Loading />;
  if (session === null) {
    return (
      <Center>
        <p className="text-lg">This session no longer exists.</p>
      </Center>
    );
  }

  async function onChoose(optionIndex: number) {
    if (!session || !current || !user) return;
    if (submittedFor?.qid === current.id) return;
    const startMs = session.currentQuestionStartedAt?.toMillis?.() ?? Date.now();
    const elapsed = Math.max(0, (Date.now() - startMs) / 1000);
    const correct = optionIndex === current.correctIndex;
    const points = computePoints(correct, elapsed, current.timeLimitSec);
    setSubmittedFor({ qid: current.id, choice: optionIndex, points });
    try {
      await submitAnswer(session.id, user.uid, current.id, optionIndex, points);
    } catch (e) {
      console.error(e);
      setSubmittedFor(null);
    }
  }

  if (!me) {
    return (
      <Center>
        <p className="text-lg">
          You're not in this session. Go back to the join screen and enter the
          code.
        </p>
      </Center>
    );
  }

  if (session.status === "lobby") {
    return (
      <Center>
        <div className="text-center">
          <div className="mb-3 text-sm uppercase tracking-widest text-blue-100">
            You're in, {me.name}!
          </div>
          <div className="text-3xl font-black">
            Waiting for the host to start…
          </div>
          <div className="mt-6 text-sm text-blue-100">
            {players.length} player{players.length === 1 ? "" : "s"} in the lobby
          </div>
        </div>
      </Center>
    );
  }

  if (session.status === "finished") {
    const ranked = [...players].sort((a, b) => b.score - a.score);
    const rank = ranked.findIndex((p) => p.id === user.uid) + 1;
    return (
      <Center>
        <div className="text-center">
          <div className="text-lg uppercase tracking-widest text-blue-100">
            Final result
          </div>
          <div className="my-3 text-6xl font-black">#{rank}</div>
          <div className="text-2xl font-bold">{me.name}</div>
          <div className="mt-1 text-xl font-mono">{me.score} pts</div>
        </div>
      </Center>
    );
  }

  if (session.status === "reveal" && current) {
    const sub = submittedFor?.qid === current.id ? submittedFor : null;
    const correct = sub ? sub.choice === current.correctIndex : false;
    return (
      <Center>
        <div className="text-center">
          {sub ? (
            <>
              <div className="mb-2 text-xl uppercase tracking-widest text-blue-100">
                {correct ? "Correct!" : "Not this time"}
              </div>
              <div className="my-3 text-5xl font-black">
                {correct ? `+${sub.points}` : "+0"}
              </div>
            </>
          ) : (
            <div className="text-2xl font-bold">Hang tight…</div>
          )}
          <div className="mt-6 text-lg">
            Your score: <b>{me.score}</b>
          </div>
        </div>
      </Center>
    );
  }

  if (session.status === "question" && current) {
    const sub = submittedFor?.qid === current.id ? submittedFor : null;
    return (
      <div className="flex min-h-screen flex-col bg-gradient-to-b from-choice-blue to-blue-900 p-5 text-white">
        <Timer
          startedAt={session.currentQuestionStartedAt}
          durationSec={current.timeLimitSec}
        />
        <div className="my-6 text-center text-2xl font-black">
          {current.text}
        </div>

        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          {current.options.map((opt, i) => (
            <AnswerButton
              key={i}
              index={i}
              disabled={!!sub}
              selected={sub?.choice === i}
              dim={!!sub && sub.choice !== i}
              onClick={() => onChoose(i)}
            >
              {opt}
            </AnswerButton>
          ))}
        </div>

        {sub && (
          <div className="mt-4 text-center text-blue-100">
            Answer locked in. Waiting for reveal…
          </div>
        )}
      </div>
    );
  }

  return <Loading />;
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-choice-blue to-blue-900 px-6 text-white">
      {children}
    </div>
  );
}
