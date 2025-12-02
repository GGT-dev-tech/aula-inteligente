import { useEffect, useState } from "react";
import axios from "axios";
import { marked } from "marked";
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/lessons`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => setLessons(res.data))
      .catch(() => alert("Erro ao carregar aulas"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-8">
      <h1 className="text-5xl font-bold mb-12 text-center text-indigo-800">
        Minhas Aulas com IA
      </h1>

      {loading && <p className="text-center text-2xl">Carregando suas aulas...</p>}

      {!loading && lessons.length === 0 && (
        <div className="text-center mt-20">
          <p className="text-3xl text-gray-600">Nenhuma aula publicada ainda.</p>
          <p className="text-xl text-gray-500 mt-4">Peça ao professor para gerar novas aulas!</p>
        </div>
      )}

      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto">
        {lessons.map((lesson) => (
          <div
            key={lesson.id}
            onClick={() => navigate(`/lesson/${lesson.id}`)}
            className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transform hover:scale-105 transition cursor-pointer"
          >
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-32 flex items-center justify-center">
              <h2 className="text-3xl font-bold text-white text-center px-6">{lesson.title}</h2>
            </div>
            <div className="p-8">
              <div
                className="prose prose-sm text-gray-700 line-clamp-4"
                dangerouslySetInnerHTML={{
                  __html: marked.parse((lesson.content_md || "").slice(0, 300) + "..."),
                }}
              />
              <p className="text-indigo-600 font-bold mt-6 text-right">Abrir aula completa →</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}