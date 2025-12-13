import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from "react-router-dom";
import { useEffect } from "react";
import StudentDashboard from "./pages/studentdashboard";
import LessonView from "./pages/LessonView";
import Login from "./pages/Login";
import ProfessorDashboard from "./pages/ProfessorDashboard";
import Settings from "./pages/Settings"; 
import Home from "./pages/Home";

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Redireciona automaticamente para a tela correta com base no role
  if (role === "professor" && window.location.pathname === "/") {
    return <Navigate to="/professor" replace />;
  }
  if (role === "aluno" && window.location.pathname === "/") {
    return <Navigate to="/student" replace />;
  }

  return children;
}

function Header() {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (confirm("Tem certeza que deseja sair?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      navigate("/login");
    }
  };

  return (
    <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-2xl">
      <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
        {/* Título clicável — volta para dashboard */}
        <h1
          onClick={() => {
            const role = localStorage.getItem("role");
            navigate(role === "professor" ? "/professor" : "/student");
          }}
          className="text-3xl md:text-4xl font-bold cursor-pointer hover:opacity-90 transition"
        >
          Aula Inteligente com IA
        </h1>

        {/* Botões à direita */}
        <div className="flex items-center gap-6">
          {/* BOTÃO DE CONFIGURAÇÕES */}
          <button
            onClick={() => navigate("/settings")}
            className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-full font-semibold text-lg backdrop-blur transition flex items-center gap-2"
          >
            ⚙️ Configurações
          </button>

          {/* BOTÃO DE SAIR */}
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-6 py-3 rounded-full font-semibold text-lg transition shadow-lg"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}

function App() {
  const token = localStorage.getItem("token");

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
        {/* Header só aparece se estiver logado */}
        {token && <Header />}

        <Routes>
          {/* Tela de login */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/" element={token ? <Navigate to="/student" replace /> : <Login />} />

          {/* Rotas protegidas */}
          <Route
            path="/student"
            element={
              <ProtectedRoute>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/professor"
            element={
              <ProtectedRoute>
                <ProfessorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lesson/:id"
            element={
              <ProtectedRoute>
                <LessonView />
              </ProtectedRoute>
            }
          />

          {/* Rota fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;