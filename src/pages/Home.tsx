import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function Home() {
  const { user, isAdmin, loading } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-choice-blue to-blue-900 px-6 text-white">
      <h1 className="mb-2 text-center text-6xl font-black tracking-tight">
        Techucebreaker
      </h1>
      <p className="mb-10 max-w-xl text-center text-lg text-blue-100">
        Live icebreaker quizzes for calls. Create a question set, share a code,
        watch the leaderboard fill up.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to="/join"
          className="rounded-full bg-white px-8 py-3 text-center text-lg font-bold text-choice-blue shadow-lg hover:bg-blue-50"
        >
          Join a game
        </Link>
        {!loading && user && isAdmin ? (
          <Link
            to="/admin"
            className="rounded-full border-2 border-white px-8 py-3 text-center text-lg font-bold text-white hover:bg-white/10"
          >
            Admin dashboard
          </Link>
        ) : (
          <Link
            to="/login"
            className="rounded-full border-2 border-white px-8 py-3 text-center text-lg font-bold text-white hover:bg-white/10"
          >
            Admin login
          </Link>
        )}
      </div>
    </div>
  );
}
