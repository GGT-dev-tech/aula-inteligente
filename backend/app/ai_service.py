# backend/app/ai_service.py
import httpx
import json
import os
from dotenv import load_dotenv

load_dotenv()

async def generate_lesson(prompt: str, title: str, subject: str):
    system_prompt = f"""Você é um professor excelente e rápido.
Crie uma aula curta e objetiva sobre: {title}
Disciplina: {subject}

Instruções: {prompt}

RESPONDA SOMENTE com JSON válido (sem ```json, sem texto extra):

{{
  "lesson_md": "# {title}\\n\\nConteúdo em markdown...",
  "exercises": [
    {{
      "question": "Exemplo de pergunta?",
      "options": ["A) errada", "B) certa", "C) errada", "D) errada"],
      "correct_answer": "B",
      "explanation": "Porque é assim."
    }}
  ]
}}

Seja direto, rápido e didático."""

    async with httpx.AsyncClient(timeout=600.0) as client:  # 2 minutos é suficiente
        try:
            response = await client.post(
                "http://127.0.0.1:11434/api/chat",
                json={
                    "model": "llama3.2:1b",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": "Gere agora, rápido!"}
                    ],
                    "stream": False,
                    "options": {
                        "temperature": 0.3,     # ← baixo = mais rápido e direto
                        "num_predict": 1024
                    }
                }
            )
            response.raise_for_status()
            data = response.json()
            content = data["message"]["content"]

            # Extrai JSON
            start = content.find("{")
            end = content.rfind("}") + 1
            if start == -1 or end == 0:
                return {"lesson_md": f"# {title}\n\n{content}", "exercises": []}

            json_str = content[start:end]
            result = json.loads(json_str)
            result.setdefault("lesson_md", f"# {title}\n\nAula gerada.")
            result.setdefault("exercises", [])
            return result

        except Exception as e:
            error_msg = f"Erro na IA: {str(e)[:200]}"
            return {
                "lesson_md": f"# Erro Temporário\n\n{error_msg}\n\nTente novamente em 10 segundos.",
                "exercises": []
            }