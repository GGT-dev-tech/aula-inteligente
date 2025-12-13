from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

# Imports internos
from . import models, schemas, crud, auth, ai_service
from .database import engine, get_db
from .auth import get_current_user

# Cria as tabelas no banco (se ainda não existirem)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Aula Inteligente MVP")

# CORS para permitir comunicação com o frontend (Vite na porta 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===========================
# AUTENTICAÇÃO
# ===========================
@app.post("/auth/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    return crud.create_user(db, user)

@app.post("/auth/login")
def login(form: schemas.Login, db: Session = Depends(get_db)):
    return crud.login_user(db, form.email, form.password)

# ===========================
# AULAS
# ===========================
@app.post("/lessons/generate")
async def generate_lesson_endpoint(
    req: schemas.LessonGenerate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "professor":
        raise HTTPException(status_code=403, detail="Apenas professores podem gerar aulas")
    return await crud.generate_and_save_lesson(db, req, current_user.id)

@app.post("/lessons/publish/{lesson_id}")
def publish_lesson(
    lesson_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return crud.publish_lesson(db, lesson_id, current_user)

@app.get("/lessons")
def list_published_lessons(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    lessons = crud.get_published_lessons_for_user(db, current_user)
    return [schemas.LessonOut.from_orm(l) for l in lessons]

@app.get("/lessons/{lesson_id}")
def get_lesson(
    lesson_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Aula não encontrada")
    
    # Alunos só veem aulas publicadas
    if current_user.role == "aluno" and not lesson.published:
        raise HTTPException(status_code=403, detail="Aula não publicada")
    
    return schemas.LessonOut.from_orm(lesson)

# ===========================
# CHATBOT
# ===========================
@app.post("/chat")
async def chat_with_lesson(
    lesson_id: int = Body(..., embed=True),
    message: str = Body(..., embed=True),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Busca a aula
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Aula não encontrada")

    # Monta contexto com conteúdo + exercícios
    exercises_text = ""
    for ex in lesson.exercises:
        try:
            options = " | ".join(json.loads(ex.options or "[]"))
        except:
            options = ""
        exercises_text += f"Pergunta: {ex.question}\nOpções: {options}\nResposta correta: {ex.correct_answer}\n\n"

    context = f"""
Você é uma professora carinhosa e paciente do ensino fundamental.

Título da aula: {lesson.title}

Conteúdo principal da aula:
{lesson.content_md}

Exercícios da aula:
{exercises_text}

Pergunta do aluno: {message}

INSTRUÇÕES IMPORTANTES:
- Responda APENAS à pergunta do aluno.
- Seja clara, didática e use exemplos simples.
- Nunca dê a resposta direta de um exercício — guie o aluno a pensar.
- Seja breve e amigável.
- Não repita o conteúdo inteiro da aula.
"""

    try:
        ai_result = await ai_service.generate_lesson(
            prompt=context,
            title="Resposta da Professora IA",
            subject="Chat"
        )
        reply = ai_result.get("lesson_md", "Desculpe, não consegui responder agora. Tente novamente!")
        reply = reply.replace("# Resposta da Professora IA", "").strip()
    except Exception as e:
        reply = "Ops, a professora IA está pensando... Tente de novo em alguns segundos!"

    return {"reply": reply}