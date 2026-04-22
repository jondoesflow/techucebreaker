import { Navigate, Route, Routes } from "react-router-dom";
import AdminGate from "./components/AdminGate";
import AdminDashboard from "./pages/AdminDashboard";
import Home from "./pages/Home";
import HostSession from "./pages/HostSession";
import Join from "./pages/Join";
import Login from "./pages/Login";
import Play from "./pages/Play";
import QuizEditor from "./pages/QuizEditor";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/join" element={<Join />} />
      <Route path="/play/:sessionId" element={<Play />} />
      <Route
        path="/admin"
        element={
          <AdminGate>
            <AdminDashboard />
          </AdminGate>
        }
      />
      <Route
        path="/admin/quizzes/:id"
        element={
          <AdminGate>
            <QuizEditor />
          </AdminGate>
        }
      />
      <Route
        path="/host/:sessionId"
        element={
          <AdminGate>
            <HostSession />
          </AdminGate>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
