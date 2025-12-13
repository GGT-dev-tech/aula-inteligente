import { useState } from "react";
import axios from "axios";
import { marked } from "marked";
import { useNavigate } from "react-router-dom";

export default function ProfessorDashboard() {
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [generated, setGenerated] = useState<any>(null);
  const [editedContent, setEditedContent] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const generate = async () => {
    if (!title.trim() || !prompt.trim()) {
      alert("Preencha o título e o prompt");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/lessons/generate`,
        {
          title,
          prompt,
          subject: "Matemática", // pode tornar dinâmico depois
          class_id: 1,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      setGenerated(res.data);
      setEditedContent(res.data.content_md || "");
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.detail || "Erro ao gerar aula. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const publish = async () => {
    if (!generated) return;

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/lessons/publish/${generated.id}`,
        { content_md: editedContent }, // envia o conteúdo editado
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      alert("Aula publicada com sucesso para os alunos!");
      setGenerated(null);
      setTitle("");
      setPrompt("");
      setEditedContent("");
    } catch (err) {
      alert("Erro ao publicar. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Cabeçalho */}
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-indigo-800">
            Gerar Aula com Inteligência Artificial
          </h1>
          <button
            onClick={() => navigate(-1)}
            className="text-indigo-600 hover:text-indigo-800 font-semibold text-lg flex items-center gap-2"
          >
            ← Voltar
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Formulário de geração */}
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Criar Nova Aula</h2>

            <input
              type="text"
              placeholder="Título da aula (ex: Frações com Pizza)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-5 py-4 border border-gray-300 rounded-xl mb-6 focus:outline-none focus:ring-4 focus:ring-indigo-300 text-lg"
              disabled={loading}
            />

            <textarea
              placeholder="Descreva o que você quer na aula (ex: explique frações para 5º ano usando pizza, inclua 3 exercícios com alternativas e adaptação para TEA)"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-5 py-4 border border-gray-300 rounded-xl h-64 mb-8 focus:outline-none focus:ring-4 focus:ring-indigo-300 text-lg resize-none"
              disabled={loading}
            />

            <button
              onClick={generate}
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-5 rounded-xl text-xl transition shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Gerando aula com IA..." : "Gerar Aula Completa"}
            </button>
          </div>

          {/* Preview + Edição */}
          {generated && (
            <div className="bg-white rounded-3xl shadow-2xl p-8 overflow-hidden flex flex-col">
              <h2 className="text-3xl font-bold text-indigo-700 mb-6">
                Pré-visualização: {generated.title}
              </h2>

              <div className="flex-1 overflow-y-auto mb-8 prose prose-lg max-w-none">
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full h-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 text-lg resize-none font-mono bg-gray-50"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={publish}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-5 rounded-xl text-xl transition shadow-lg"
                >
                  Publicar Aula Editada
                </button>
                <button
                  onClick={() => {
                    setGenerated(null);
                    setEditedContent("");
                  }}
                  className="px-8 py-5 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold rounded-xl text-xl transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mensagem inicial */}
        {!generated && !loading && (
          <div className="text-center mt-20 text-gray-600">
            <p className="text-2xl">Crie aulas completas com IA em segundos</p>
            <p className="text-xl mt-4">Edite, revise e publique para seus alunos</p>
          </div>
        )}
      </div>
    </div>
  );
}