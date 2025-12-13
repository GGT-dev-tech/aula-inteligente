import { useEffect, useState } from "react";
import axios from "axios";
import { marked } from "marked";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [filteredLessons, setFilteredLessons] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/lessons`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setLessons(res.data);
        setFilteredLessons(res.data);
      } catch (err) {
        alert("Erro ao carregar aulas");
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, []);

  // Filtro em tempo real por título
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredLessons(lessons);
    } else {
      const lowerQuery = searchQuery.toLowerCase();
      setFilteredLessons(
        lessons.filter((lesson) =>
          lesson.title.toLowerCase().includes(lowerQuery)
        )
      );
    }
  }, [searchQuery, lessons]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 md:p-8">
      {/* Título */}
      <h1 className="text-4xl md:text-5xl font-bold mb-10 text-center text-indigo-800">
        Minhas Aulas com IA
      </h1>

      {/* Barra de busca */}
      <div className="max-w-2xl mx-auto mb-12">
        <input
          type="text"
          placeholder="Buscar aula por título..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-6 py-4 text-lg border border-gray-300 rounded-full shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center text-2xl text-gray-600">
          <p>Carregando suas aulas...</p>
        </div>
      )}

      {/* Sem aulas */}
      {!loading && filteredLessons.length === 0 && (
        <div className="text-center mt-20">
          <p className="text-3xl text-gray-600 mb-4">
            {searchQuery
              ? "Nenhuma aula encontrada com esse título"
              : "Nenhuma aula publicada ainda"}
          </p>
          <p className="text-xl text-gray-500">
            {searchQuery
              ? "Tente buscar por outra palavra"
              : "Peça ao seu professor para gerar novas aulas!"}
          </p>
        </div>
      )}

      {/* Lista de aulas */}
      <div className="grid gap-10 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto">
        {filteredLessons.map((lesson) => (
          <div
            key={lesson.id}
            onClick={() => navigate(`/lesson/${lesson.id}`)}
            className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100"
          >
            {/* Cabeçalho colorido */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-32 flex items-center justify-center px-4">
              <h2 className="text-2xl md:text-3xl font-bold text-white text-center">
                {lesson.title}
              </h2>
            </div>

            {/* Conteúdo preview */}
            <div className="p-8">
              <div
                className="prose prose-sm text-gray-700 line-clamp-5"
                dangerouslySetInnerHTML={{
                  __html: marked.parse((lesson.content_md || "").slice(0, 350) + "..."),
                }}
              />
              <p className="text-indigo-600 font-bold mt-8 text-right text-lg">
                Abrir aula completa →
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}