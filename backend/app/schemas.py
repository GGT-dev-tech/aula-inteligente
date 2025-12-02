from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

class Login(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: str  # professor, aluno, responsavel, admin

class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class LessonGenerate(BaseModel):
    title: str
    prompt: str
    subject: str
    class_id: int

class ExerciseBase(BaseModel):
    question: str
    options: Optional[list[str]] = None
    correct_answer: str
    explanation: Optional[str] = None

class LessonOut(BaseModel):
    id: int
    title: str
    content_md: str
    slides_md: Optional[str] = None
    published: bool
    created_at: datetime
    exercises: List[ExerciseBase] = []

    class Config:
        from_attributes = True