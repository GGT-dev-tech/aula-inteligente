from sqlalchemy.orm import Session
from . import models, schemas, auth, ai_service
from fastapi import HTTPException
import json

def create_user(db: Session, user: schemas.UserCreate):
    # Aqui usamos a nova função que trunca a senha
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        full_name=user.full_name or user.email.split("@")[0],
        hashed_password=hashed_password,
        role=user.role.lower()
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def login_user(db: Session, email: str, password: str):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not auth.verify_password(password, user.hashed_password):
        raise HTTPException(401, "Credenciais inválidas")
    token = auth.create_access_token({"sub": user.email, "role": user.role})
    return {"access_token": token, "token_type": "bearer", "role": user.role}

async def generate_and_save_lesson(db: Session, req: schemas.LessonGenerate, professor_id: int):
    # 1. Gera o conteúdo com IA
    ai_result = await ai_service.generate_lesson(
        prompt=req.prompt,
        title=req.title,
        subject=req.subject or "Matemática"
    )

    # 2. Cria a aula (usando os campos exatos do seu models.py)
    lesson = models.Lesson(
        title=req.title,
        content_md=ai_result.get("lesson_md", "# Aula gerada automaticamente\n\nConteúdo em breve."),
        slides_path="",  # pode deixar vazio por enquanto
        subject_id=None,    # temporário (depois você escolhe o subject certo)
        class_id=None,   # opcional por enquanto
        created_by=professor_id,
        published=False
    )
    db.add(lesson)
    db.flush()  # para pegar o lesson.id antes do commit

    # 3. Salva os exercícios na tabela Exercise (como seu modelo espera)
    exercises = ai_result.get("exercises", [])
    for ex in exercises:
        exercise = models.Exercise(
            lesson_id=lesson.id,
            question=ex.get("question", "Pergunta?"),
            options=json.dumps(ex.get("options", []), ensure_ascii=False),
            correct_answer=ex.get("correct_answer", "A"),
            is_auto_correct=True
        )
        db.add(exercise)

    db.commit()
    db.refresh(lesson)

    # 4. Retorna a aula com exercícios já carregados
    db.refresh(lesson)  # garante que lesson.exercises está carregado
    return {
        "id": lesson.id,
        "title": lesson.title,
        "content_md": lesson.content_md,
        "exercises": [
            {
                "id": ex.id,
                "question": ex.question,
                "options": json.loads(ex.options) if ex.options else [],
                "correct_answer": ex.correct_answer
            }
            for ex in lesson.exercises
        ],
        "published": lesson.published,
        "created_at": lesson.created_at.isoformat()
    }

def publish_lesson(db: Session, lesson_id: int, current_user):
    lesson = db.query(models.Lesson).filter(models.Lesson.id == lesson_id).first()
    if not lesson or lesson.created_by != current_user.id:
        raise HTTPException(403, "Não autorizado")
    lesson.published = True
    db.commit()
    return {"msg": "Aula publicada com sucesso"}

def get_published_lessons_for_user(db: Session, user):
    # Simplificado: professor vê suas aulas, aluno vê todas publicadas
    if user.role == "professor":
        return db.query(models.Lesson).filter(models.Lesson.created_by == user.id).all()
    else:
        return db.query(models.Lesson).filter(models.Lesson.published == True).all()