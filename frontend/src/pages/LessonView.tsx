import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { marked } from "marked";
import ChatBot from "../components/ChatBot";

export default function LessonView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    axios
      .get(`${import.meta.env.VITE_API_URL}/lessons/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => setLesson(res.data))
      .catch((err) => {
        console.error(err);
        alert("Erro ao carregar aula");
        navigate("/student");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <p className="text-center text-3xl mt-32">Carregando aula...</p>;
  if (!lesson) return <p className="text-center text-3xl mt-32 text-red-600">Aula não encontrada</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Botão voltar */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-2"
        >
          ← Voltar para Minhas Aulas
        </button>

        {/* Card da aula */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Cabeçalho */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-10">
            <h1 className="text-5xl font-bold">{lesson.title}</h1>
            <p className="text-xl mt-3 opacity-90">Aula gerada com Inteligência Artificial</p>
          </div>

          {/* Conteúdo */}
          <div className="p-10 prose prose-lg max-w-none">
            <div dangerouslySetInnerHTML={{ __html: marked.parse(lesson.content_md || "") }} />
          </div>

          {/* Exercícios */}
          {lesson.exercises && lesson.exercises.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-10 border-t-4 border-indigo-300">
              <h2 className="text-3xl font-bold text-indigo-800 mb-8">Exercícios</h2>
              {lesson.exercises.map((ex: any, i: number) => (
                <div key={i} className="mb-10 bg-white rounded-2xl shadow-lg p-8">
                  <p className="text-xl font-semibold text-gray-800 mb-6">
                    {i + 1}. {ex.question}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ex.options.map((opt: string, idx: number) => (
                      <div
                        key={idx}
                        className="bg-gray-100 hover:bg-indigo-100 p-5 rounded-xl text-lg cursor-pointer transition border-2 border-transparent hover:border-indigo-400"
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CHATBOT — O MELHOR DE TUDO */}
          <div className="border-t-4 border-indigo-200 bg-gray-50">
            <ChatBot lessonId={lesson.id} />
          </div>
        </div>
      </div>
    </div>
  );
}