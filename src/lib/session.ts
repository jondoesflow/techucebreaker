import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "./firebase";
import { generateJoinCode } from "./codes";
import type { Answer, Player, Question, Session } from "./types";

const sessionsCol = collection(db, "sessions");

export async function startSession(
  hostUid: string,
  quizId: string,
  title: string,
  questions: Question[],
): Promise<string> {
  const code = generateJoinCode();
  const ref = await addDoc(sessionsCol, {
    quizId,
    hostUid,
    code,
    status: "lobby",
    currentQuestionIndex: -1,
    currentQuestionStartedAt: null,
    createdAt: serverTimestamp(),
    quizTitle: title,
    questions,
  });
  return ref.id;
}

export async function beginFirstQuestion(sessionId: string) {
  await updateDoc(doc(db, "sessions", sessionId), {
    status: "question",
    currentQuestionIndex: 0,
    currentQuestionStartedAt: serverTimestamp(),
  });
}

export async function revealCurrent(sessionId: string) {
  await updateDoc(doc(db, "sessions", sessionId), {
    status: "reveal",
  });
}

export async function advanceToQuestion(sessionId: string, nextIndex: number) {
  await updateDoc(doc(db, "sessions", sessionId), {
    status: "question",
    currentQuestionIndex: nextIndex,
    currentQuestionStartedAt: serverTimestamp(),
  });
}

export async function finishSession(sessionId: string) {
  await updateDoc(doc(db, "sessions", sessionId), {
    status: "finished",
  });
}

export async function lookupSessionByCode(
  code: string,
): Promise<{ id: string; session: Session } | null> {
  const q = query(sessionsCol, where("code", "==", code.toUpperCase()), limit(1));
  const snap = await getDocs(q);
  const first = snap.docs[0];
  if (!first) return null;
  return {
    id: first.id,
    session: { id: first.id, ...(first.data() as Omit<Session, "id">) },
  };
}

export async function joinSession(
  sessionId: string,
  uid: string,
  name: string,
): Promise<void> {
  await setDoc(doc(db, "sessions", sessionId, "players", uid), {
    name,
    score: 0,
    joinedAt: serverTimestamp(),
  });
}

export async function submitAnswer(
  sessionId: string,
  uid: string,
  questionId: string,
  optionIndex: number,
  points: number,
) {
  const id = `${questionId}_${uid}`;
  await setDoc(doc(db, "sessions", sessionId, "answers", id), {
    uid,
    questionId,
    optionIndex,
    points,
    answeredAt: serverTimestamp(),
  });
  // Mirror the running score on the player doc so the leaderboard reads one
  // collection. Host also recomputes from answers on reveal, so this is just
  // a convenience and doesn't need to be transactionally perfect.
  const playerRef = doc(db, "sessions", sessionId, "players", uid);
  const snap = await getDoc(playerRef);
  const prev = (snap.data()?.score as number) ?? 0;
  await updateDoc(playerRef, { score: prev + points });
}

export function useSession(sessionId: string | undefined) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    if (!sessionId) {
      setSession(null);
      return;
    }
    return onSnapshot(doc(db, "sessions", sessionId), (snap) => {
      if (!snap.exists()) {
        setSession(null);
        return;
      }
      setSession({ id: snap.id, ...(snap.data() as Omit<Session, "id">) });
    });
  }, [sessionId]);
  return session;
}

export function usePlayers(sessionId: string | undefined) {
  const [players, setPlayers] = useState<Player[]>([]);
  useEffect(() => {
    if (!sessionId) {
      setPlayers([]);
      return;
    }
    const q = query(
      collection(db, "sessions", sessionId, "players"),
      orderBy("joinedAt", "asc"),
    );
    return onSnapshot(q, (snap) => {
      setPlayers(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Player, "id">) })),
      );
    });
  }, [sessionId]);
  return players;
}

export function useAnswersForQuestion(
  sessionId: string | undefined,
  questionId: string | undefined,
) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  useEffect(() => {
    if (!sessionId || !questionId) {
      setAnswers([]);
      return;
    }
    const q = query(
      collection(db, "sessions", sessionId, "answers"),
      where("questionId", "==", questionId),
    );
    return onSnapshot(q, (snap) => {
      setAnswers(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Answer, "id">) })),
      );
    });
  }, [sessionId, questionId]);
  return answers;
}
