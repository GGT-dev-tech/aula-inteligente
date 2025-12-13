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
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("ID da aula não encontrado");
      setLoading(false);
      return;
    }

    const fetchLesson = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/lessons/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setLesson(res.data);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data?.detail || "Erro ao carregar a aula. Tente novamente.");
      } finally {
        setLoading(false);
      }
    };

    fetchLesson();
  }, [id]);

  // Loading skeleton bonito
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-10 animate-pulse">
            <div className="h-32 bg-gradient-to-r from-indigo-300 to-purple-300 rounded-2xl mb-10"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-full"></div>
              <div className="h-8 bg-gray-200 rounded w-11/12"></div>
              <div className="h-8 bg-gray-200 rounded w-10/12"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Erro amigável
  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-2xl">
          <h2 className="text-4xl font-bold text-red-600 mb-6">Oops! Algo deu errado</h2>
          <p className="text-xl text-gray-700 mb-8">{error || "Aula não encontrada"}</p>
          <button
            onClick={() => navigate("/student")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl text-lg transition shadow-lg"
          >
            Voltar para Minhas Aulas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Botão voltar destacado */}
        <button
          onClick={() => navigate(-1)}
          className="mb-8 inline-flex items-center gap-3 text-indigo-700 hover:text-indigo-900 font-bold text-xl transition transform hover:-translate-x-2"
        >
          <span className="text-3xl">←</span>
          Voltar para Minhas Aulas
        </button>

        {/* Card principal da aula */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
          {/* Cabeçalho gradient */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-12 md:p-16">
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              {lesson.title}
            </h1>
            <p className="text-xl md:text-2xl mt-4 opacity-90">
              Aula gerada com Inteligência Artificial especialmente para você ✨
            </p>
          </div>

          {/* Conteúdo da aula */}
          <div className="p-10 md:p-16 prose prose-xl max-w-none">
            <div dangerouslySetInnerHTML={{ __html: marked.parse(lesson.content_md || "") }} />
          </div>

          {/* Exercícios interativos */}
          {lesson.exercises && lesson.exercises.length > 0 ? (
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-10 md:p-16 border-t-8 border-indigo-400">
              <h2 className="text-4xl font-bold text-indigo-800 mb-12 text-center">
                Exercícios Práticos
              </h2>
              <div className="space-y-12">
                {lesson.exercises.map((ex: any, i: number) => (
                  <div
                    key={i}
                    className="bg-white rounded-3xl shadow-xl p-8 md:p-12 transform hover:scale-105 transition duration-300"
                  >
                    <p className="text-2xl font-bold text-gray-800 mb-8">
                      {i + 1}. {ex.question}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {ex.options.map((opt: string, idx: number) => (
                        <div
                          key={idx}
                          className="bg-gradient-to-r from-gray-100 to-gray-50 hover:from-indigo-100 hover:to-purple-100 p-6 rounded-2xl text-xl cursor-pointer transition-all duration-300 border-4 border-transparent hover:border-indigo-400 shadow-md hover:shadow-xl transform hover:-translate-y-1"
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-16 text-center text-gray-600">
              <p className="text-2xl">Esta aula ainda não tem exercícios.</p>
              <p className="text-xl mt-4">Peça ao professor para adicionar!</p>
            </div>
          )}

          {/* CHATBOT — A ESTRELA DA AULA */}
          <div className="border-t-8 border-purple-300 bg-gradient-to-b from-purple-50 to-indigo-50">
            <ChatBot lessonId={lesson.id} />
          </div>
        </div>
      </div>
    </div>
  );
}