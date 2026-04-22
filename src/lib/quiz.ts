import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { nanoid } from "nanoid";
import { db } from "./firebase";
import type { Question, Quiz } from "./types";

const quizzesCol = collection(db, "quizzes");

export function newBlankQuestion(): Question {
  return {
    id: nanoid(8),
    text: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    timeLimitSec: 20,
  };
}

export async function createQuiz(ownerUid: string, title: string): Promise<string> {
  const ref = await addDoc(quizzesCol, {
    ownerUid,
    title,
    questions: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateQuiz(
  id: string,
  patch: Partial<Pick<Quiz, "title" | "questions">>,
) {
  await updateDoc(doc(db, "quizzes", id), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteQuiz(id: string) {
  await deleteDoc(doc(db, "quizzes", id));
}

export async function getQuizOnce(id: string): Promise<Quiz | null> {
  const snap = await getDoc(doc(db, "quizzes", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Quiz, "id">) };
}

export function useQuizzes(ownerUid: string | null) {
  const [quizzes, setQuizzes] = useState<Quiz[] | null>(null);
  useEffect(() => {
    if (!ownerUid) {
      setQuizzes(null);
      return;
    }
    const q = query(
      quizzesCol,
      where("ownerUid", "==", ownerUid),
      orderBy("updatedAt", "desc"),
    );
    return onSnapshot(q, (snap) => {
      setQuizzes(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Quiz, "id">) })),
      );
    });
  }, [ownerUid]);
  return quizzes;
}

export function useQuiz(id: string | undefined) {
  const [quiz, setQuiz] = useState<Quiz | null | undefined>(undefined);
  useEffect(() => {
    if (!id) {
      setQuiz(null);
      return;
    }
    return onSnapshot(doc(db, "quizzes", id), (snap) => {
      if (!snap.exists()) {
        setQuiz(null);
        return;
      }
      setQuiz({ id: snap.id, ...(snap.data() as Omit<Quiz, "id">) });
    });
  }, [id]);
  return quiz;
}
