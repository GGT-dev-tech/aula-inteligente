import { useState, useEffect, useRef } from "react";

interface ChatBotProps {
  lessonId: number;
}

export default function ChatBot({ lessonId }: ChatBotProps) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll automático para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          lesson_id: lessonId,
          message: userMessage,
        }),
      });

      if (!res.ok) throw new Error("Erro na resposta da IA");

      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Ops! A professora IA está pensando... Tente novamente em alguns segundos! 😊" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="mt-12 border-t-4 border-indigo-300 bg-gradient-to-b from-indigo-50 to-purple-50 rounded-3xl shadow-xl p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
          IA
        </div>
        <div>
          <h2 className="text-3xl font-bold text-indigo-800">Professora IA</h2>
          <p className="text-indigo-600">Estou aqui para te ajudar com a aula! Pergunte qualquer coisa 😊</p>
        </div>
      </div>

      {/* Área de mensagens */}
      <div className="bg-white rounded-2xl shadow-inner h-96 overflow-y-auto p-6 mb-6 border border-indigo-200">
        {messages.length === 0 && (
          <div className="text-center mt-20 text-gray-500">
            <p className="text-xl mb-4">Olá! Eu sou a Professora IA 👩‍🏫</p>
            <p className="text-lg">Pode perguntar qualquer coisa sobre a aula!</p>
            <p className="text-md mt-4 opacity-70">Exemplos:</p>
            <p className="text-sm italic">"O que é fração?"</p>
            <p className="text-sm italic">"Me ajuda no exercício 2?"</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-6 flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
          >
            <div className={`flex gap-3 max-w-3xl ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              {/* Avatar */}
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md flex-shrink-0 ${
                  m.role === "user" ? "bg-indigo-600" : "bg-gradient-to-br from-pink-400 to-purple-500"
                }`}
              >
                {m.role === "user" ? "EU" : "IA"}
              </div>

              {/* Balão de mensagem */}
              <div
                className={`px-6 py-4 rounded-3xl shadow-md ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none"
                    : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                }`}
              >
                {m.role === "assistant" && <p className="text-sm font-semibold text-indigo-600 mb-1">Professora IA</p>}
                <p className="text-lg leading-relaxed whitespace-pre-wrap">{m.content}</p>
              </div>
            </div>
          </div>
        ))}

        {/* Loading */}
        {loading && (
          <div className="flex justify-start mb-6">
            <div className="flex gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-xl shadow-md">
                IA
              </div>
              <div className="bg-white px-6 py-4 rounded-3xl shadow-md border border-gray-200 rounded-tl-none">
                <p className="text-lg animate-pulse">Pensando na resposta...</p>
              </div>
            </div>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Digite sua dúvida sobre a aula..."
          className="flex-1 px-6 py-4 border-2 border-indigo-300 rounded-full focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-200 transition text-lg shadow-inner"
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg transition transform hover:scale-105 disabled:transform-none"
        >
          {loading ? "Enviando..." : "Enviar"}
        </button>
      </div>
    </div>
  );
}