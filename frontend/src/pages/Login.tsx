import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState("aluno");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    // Validação básica
    if (!email.includes("@") || password.length < 6) {
      setMessage({ type: "error", text: "Email inválido ou senha muito curta (mínimo 6 caracteres)" });
      setLoading(false);
      return;
    }

    const url = isRegister
      ? `${import.meta.env.VITE_API_URL}/auth/register`
      : `${import.meta.env.VITE_API_URL}/auth/login`;

    const payload = isRegister
      ? { email, password, full_name: fullName || email.split("@")[0], role }
      : { email, password };

    try {
      const res = await axios.post(url, payload);

      if (isRegister) {
        setMessage({ type: "success", text: "Conta criada com sucesso! Agora faça login." });
        setIsRegister(false);
        setPassword("");
        setFullName("");
      } else {
        const token = res.data.access_token;
        const userRole = res.data.role;

        localStorage.setItem("token", token);
        localStorage.setItem("role", userRole);

        // Redirecionamento automático
        if (userRole === "professor") {
          navigate("/professor");
        } else if (userRole === "aluno") {
          navigate("/student");
        } else if (userRole === "responsavel") {
          navigate("/responsavel");
        } else {
          navigate("/");
        }
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || "Erro ao processar. Tente novamente.";
      setMessage({ type: "error", text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-lg">
        <h2 className="text-4xl font-bold text-center mb-10 text-indigo-700">
          {isRegister ? "Crie sua Conta" : "Bem-vindo de volta!"}
        </h2>

        {/* Mensagem de status */}
        {message && (
          <div
            className={`p-4 rounded-xl text-center font-medium mb-6 ${
              message.type === "success"
                ? "bg-green-100 text-green-800 border border-green-300"
                : "bg-red-100 text-red-800 border border-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="email"
            placeholder="Seu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition text-lg"
            required
            disabled={loading}
          />

          {isRegister && (
            <input
              type="text"
              placeholder="Seu nome completo (opcional)"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition text-lg"
              disabled={loading}
            />
          )}

          <input
            type="password"
            placeholder="Sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition text-lg"
            required
            disabled={loading}
          />

          {isRegister && (
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 text-lg"
              disabled={loading}
            >
              <option value="aluno">Sou Aluno</option>
              <option value="professor">Sou Professor</option>
              <option value="responsavel">Sou Responsável</option>
            </select>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-5 rounded-xl text-xl transition shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Processando..." : isRegister ? "Criar Minha Conta" : "Entrar na Plataforma"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setPassword("");
              setFullName("");
              setMessage(null);
            }}
            className="text-indigo-600 hover:text-indigo-800 font-semibold text-lg hover:underline transition"
          >
            {isRegister ? "Já tem conta? Faça login" : "Não tem conta? Crie uma agora"}
          </button>
        </div>

        {/* Placeholder para "Esqueci senha" */}
        {!isRegister && (
          <div className="mt-6 text-center">
            <button className="text-gray-600 hover:text-gray-800 text-sm">
              Esqueci minha senha
            </button>
          </div>
        )}
      </div>
    </div>
  );
}