from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from ..database import get_db
from ..models import User, RoleEnum
from ..schemas import UserCreate, UserOut, TokenOut
from ..auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user,
)
from ..config import settings

router = APIRouter(prefix="/auth", tags=["Auth"])


# ---------- MODELOS ----------
class LoginIn(BaseModel):
    email: EmailStr
    password: str


# ---------- ENDPOINTS ----------
@router.post("/register", response_model=UserOut, status_code=201)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="El correo ya está registrado")
    user = User(
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        role=RoleEnum.USER.value,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales inválidas"
        )
    token = create_access_token({"id": user.id, "email": user.email, "role": user.role})
    # devolvemos dict; FastAPI lo valida contra TokenOut
    return {"access_token": token, "user": user}


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/register-admin", response_model=UserOut, status_code=201)
def register_admin(
    payload: UserCreate,
    db: Session = Depends(get_db),
    x_admin_invite: str | None = Header(default=None),
):
    """
    Crea un usuario con rol ADMIN si el header 'X-Admin-Invite' coincide con ADMIN_INVITE_CODE.
    """
    if not settings.admin_invite_code:
        raise HTTPException(
            status_code=400, detail="ADMIN_INVITE_CODE no configurado"
        )
    if not x_admin_invite or x_admin_invite != settings.admin_invite_code:
        raise HTTPException(status_code=401, detail="Código de invitación inválido")

    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="El correo ya está registrado")

    user = User(
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        role=RoleEnum.ADMIN.value,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
