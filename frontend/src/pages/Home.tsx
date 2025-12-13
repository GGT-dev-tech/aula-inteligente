import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header simples como na foto da Telerik */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-indigo-700">Aula Inteligente com IA</h1>
          <button
            onClick={handleStart}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold text-lg hover:shadow-xl transition"
          >
            Começar Agora
          </button>
        </div>
      </header>

      {/* Hero principal - estilo Telerik */}
      <main className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-8 leading-tight">
          Aulas Inteligentes Feitas Fáceis
        </h2>
        <p className="text-2xl text-gray-600 mb-12 max-w-4xl mx-auto">
          Gere planos de aula completos, exercícios e adaptações com Inteligência Artificial em segundos. 
          Perfeito para professores que querem inovar e incluir todos os alunos.
        </p>

        <button
          onClick={handleStart}
          className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xl font-bold py-6 px-12 rounded-full shadow-2xl hover:shadow-3xl transition transform hover:scale-105"
        >
          Experimente Grátis Agora
        </button>

        {/* Cards como na foto */}
        <div className="grid md:grid-cols-3 gap-10 mt-24">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-10 rounded-3xl shadow-xl">
            <h3 className="text-2xl font-bold text-indigo-800 mb-4">Geração com IA</h3>
            <p className="text-gray-700">Crie aulas completas com 1 clique usando modelos avançados de IA.</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-10 rounded-3xl shadow-xl">
            <h3 className="text-2xl font-bold text-purple-800 mb-4">Inclusão Total</h3>
            <p className="text-gray-700">Adaptações automáticas para TEA, TDAH, dislexia e mais.</p>
          </div>

          <div className="bg-gradient-to-br from-pink-50 to-indigo-50 p-10 rounded-3xl shadow-xl">
            <h3 className="text-2xl font-bold text-pink-800 mb-4">Chatbot 24h</h3>
            <p className="text-gray-700">Alunos tiram dúvidas a qualquer hora com a Professora IA.</p>
          </div>
        </div>
      </main>

      <footer className="bg-gray-100 py-8 mt-32">
        <p className="text-center text-gray-600">© 2025 Aula Inteligente com IA - Transformando a educação</p>
      </footer>
    </div>
  );
}