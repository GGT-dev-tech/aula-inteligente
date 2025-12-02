import { useState } from "react";
import axios from "axios";
import { marked } from "marked";
import { useNavigate } from 'react-router-dom';

export default function ProfessorDashboard() {
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [generated, setGenerated] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!title || !prompt) return alert("Preencha título e prompt");
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:8000/lessons/generate",
        {
          title,
          prompt,
          subject: "Matemática",
          class_id: 1,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      setGenerated(res.data);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.detail || "Erro ao gerar aula");
    } finally {
      setLoading(false);
    }
  };

  const publish = async (id: number) => {
    try {
      await axios.post(
        `http://localhost:8000/lessons/publish/${id}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      alert("Aula publicada com sucesso!");
    } catch (err) {
      alert("Erro ao publicar");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Professor - Gerar Aula com IA</h1>

      <div className="grid md:grid-cols-2 gap-8 max-w-7xl">
        {/* Formulário */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <input
            type="text"
            placeholder="Título da aula"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 border rounded mb-4 text-lg"
          />
          <textarea
            placeholder="Descreva o que você quer na aula (ex: frações para 5º ano, com exercícios e adaptação TEA)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full p-3 border rounded h-48 text-lg"
          />
          <button
            onClick={generate}
            disabled={loading}
            className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg text-xl transition"
          >
            {loading ? "Gerando com IA..." : "Gerar Aula Completa"}
          </button>
        </div>

        {/* Preview */}
        {generated && (
          <div className="bg-white p-8 rounded-lg shadow-lg overflow-auto">
            <h2 className="text-3xl font-bold mb-6">{generated.title}</h2>
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: marked.parse(generated.content_md || "") }}
            />
            <button
              onClick={() => publish(generated.id)}
              className="mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
            >
              Publicar para os Alunos
            </button>
          </div>
        )}
      </div>
    </div>
  );
}