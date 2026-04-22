import { Timestamp } from "firebase/firestore";

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  timeLimitSec: number;
};

export type Quiz = {
  id: string;
  ownerUid: string;
  title: string;
  questions: Question[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type SessionStatus = "lobby" | "question" | "reveal" | "finished";

export type Session = {
  id: string;
  quizId: string;
  hostUid: string;
  code: string;
  status: SessionStatus;
  currentQuestionIndex: number;
  currentQuestionStartedAt: Timestamp | null;
  createdAt: Timestamp | null;
  // Snapshot of the quiz taken when the session was launched so players can
  // read questions without needing access to the private quizzes collection.
  quizTitle: string;
  questions: Question[];
};

export type Player = {
  id: string; // uid
  name: string;
  score: number;
  joinedAt: Timestamp | null;
};

export type Answer = {
  id: string; // questionId_uid
  uid: string;
  questionId: string;
  optionIndex: number;
  points: number;
  answeredAt: Timestamp | null;
};
