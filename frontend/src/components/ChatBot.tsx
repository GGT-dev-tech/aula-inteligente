import { useState } from "react";

interface ChatBotProps {
  lessonId: number;
}

export default function ChatBot({ lessonId }: ChatBotProps) {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setMessages((m) => [...m, { role: "user", content: userMessage }]);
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

      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", content: "Ops, a professora IA está descansando. Tente de novo em 10 segundos!" }]);
    }
    setLoading(false);
  };

  return (
    <div className="mt-12 border-t-2 border-indigo-200 pt-8">
      <h2 className="text-2xl font-bold text-indigo-700 mb-6 flex items-center gap-3">
        Chat com a Professora IA
      </h2>

      <div className="bg-gray-50 rounded-xl p-4 h-96 overflow-y-auto mb-4 border border-gray-200">
        {messages.length === 0 && (
          <p className="text-gray-500 text-center mt-20">
            Pergunte qualquer coisa sobre a aula!
            <br />
            Ex: "O que é fração?" ou "Me explica o exercício 2"
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-4 flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xs md:max-w-md px-4 py-3 rounded-2xl ${
                m.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-300 text-gray-800"
              }`}
            >
              {m.role === "assistant" && <span className="text-xs text-indigo-600 block mb-1">Professora IA</span>}
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-300 px-4 py-3 rounded-2xl">
              <span className="text-xs text-indigo-600 block mb-1">Professora IA</span>
              <span className="animate-pulse">pensando...</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Faça uma pergunta sobre a aula..."
          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-indigo-500"
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-xl font-semibold transition"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}