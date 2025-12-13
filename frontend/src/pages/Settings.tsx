import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleUpdatePassword = async () => {
    // Validações básicas
    if (!newPassword || !confirmPassword) {
      setMessage("Preencha os dois campos");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("As senhas não coincidem");
      return;
    }

    if (newPassword.length < 6) {
      setMessage("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/user/password`,
        { password: newPassword },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      setMessage("Senha atualizada com sucesso!");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || "Erro ao atualizar senha. Tente novamente.";
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Card principal */}
        <div className="bg-white rounded-3xl shadow-2xl p-10">
          <h1 className="text-4xl font-bold text-center text-indigo-700 mb-10">
            Configurações da Conta
          </h1>

          {/* Formulário de senha */}
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">
                Nova Senha
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Digite sua nova senha"
                className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition text-lg"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">
                Confirmar Nova Senha
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a nova senha"
                className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition text-lg"
                disabled={loading}
              />
            </div>

            {/* Mensagem de status */}
            {message && (
              <div
                className={`p-4 rounded-xl text-center font-medium text-lg ${
                  message.includes("sucesso")
                    ? "bg-green-100 text-green-800 border border-green-300"
                    : "bg-red-100 text-red-800 border border-red-300"
                }`}
              >
                {message}
              </div>
            )}

            {/* Botão */}
            <button
              onClick={handleUpdatePassword}
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-5 rounded-xl font-bold text-xl hover:from-indigo-700 hover:to-purple-700 transition shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Atualizando..." : "Atualizar Senha"}
            </button>
          </div>

          {/* Botão voltar */}
          <div className="mt-10 text-center">
            <button
              onClick={() => navigate(-1)}
              className="text-indigo-600 hover:text-indigo-800 font-semibold text-lg flex items-center gap-2 mx-auto"
            >
              ← Voltar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}