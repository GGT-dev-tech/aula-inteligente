from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from . import models, schemas, crud, auth, database, ai_service
from .dependencies import get_db
from sqlalchemy.orm import Session
from app.auth import get_current_user   # ESSA LINHA É A QUE ESTAVA FALTANDO!
from app.ai_service import generate_lesson


app = FastAPI(title="Aula Inteligente MVP")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(bind=database.engine)

# Rotas já mostradas antes + uma extra para teste rápido
@app.post("/auth/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db=Depends(get_db)):
    return crud.create_user(db, user)

@app.post("/auth/login")
def login(form: schemas.Login, db=Depends(get_db)):
    return crud.login_user(db, form.email, form.password)

@app.post("/lessons/generate", response_model=schemas.LessonOut)
async def generate(req: schemas.LessonGenerate, user=Depends(auth.get_current_user), db=Depends(get_db)):
    if user.role != "professor":
        raise HTTPException(403, "Apenas professores")
    return await crud.generate_and_save_lesson(db, req, user.id)

@app.post("/lessons/publish/{lesson_id}")
def publish(lesson_id: int, user=Depends(auth.get_current_user), db=Depends(get_db)):
    return crud.publish_lesson(db, lesson_id, user)

@app.get("/lessons")
def my_lessons(user=Depends(auth.get_current_user), db=Depends(get_db)):
    lessons = crud.get_published_lessons_for_user(db, user)
    return [schemas.LessonOut.from_orm(l) for l in lessons]

@app.get("/lessons/{lesson_id}", response_model=schemas.LessonOut)
def get_lesson(lesson_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(404, "Aula não encontrada")
    # Permissão simples: aluno pode ver só se publicada
    if current_user.role == "aluno" and not lesson.published:
        raise HTTPException(403, "Aula não publicada")
    return lesson

@app.post("/chat")
async def chat_with_lesson(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
    lesson_id: int = Body(..., embed=True),
    message: str = Body(..., embed=True)
):
    # Busca a aula
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(404, "Aula não encontrada")

    # Monta contexto com conteúdo + exercícios
    exercises_text = ""
    for ex in lesson.exercises:
        options = " | ".join(json.loads(ex.options)) if ex.options else ""
        exercises_text += f"Pergunta: {ex.question}\nOpções: {options}\nResposta correta: {ex.correct_answer}\n\n"

    context = f"""
    Você é uma professora carinhosa do ensino fundamental.
    Aula: {lesson.title}
    Conteúdo:
    {lesson.content_md}

    Exercícios:
    {exercises_text}

    Pergunta do aluno: {message}

    Responda de forma clara, didática e nunca dê a resposta direta do exercício.
    Use exemplos simples e incentive o aluno a pensar.
    """

    # Chama a IA (llama3.2:1b ou o que você estiver usando)
    ai_result = await ai_service.generate_lesson(
        prompt=context,
        title="Resposta da Professora IA",
        subject="Chat"
    )

    reply = ai_result.get("lesson_md", "Desculpe, não consegui responder agora. Tente de novo!")
    reply = reply.replace("# Resposta da Professora IA", "").strip()

    return {"reply": reply}