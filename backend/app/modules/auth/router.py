from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.config import settings
from app.core.deps import CurrentUser
from app.core.security import COOKIE_NAME
from app.modules.auth.schemas import MensajeRespuesta
from app.modules.auth.service import AuthService, get_auth_service
from app.modules.usuarios.schemas import UserCreate, UserPublic
from app.modules.usuarios.service import UsuarioService, get_usuario_service

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(datos: UserCreate, service: Annotated[UsuarioService, Depends(get_usuario_service)]):
    return service.registrar(datos)


@router.post("/token", response_model=MensajeRespuesta)
def login(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    response: Response,
    service: Annotated[AuthService, Depends(get_auth_service)],
):
    token = service.login(form.username, form.password)
    response.set_cookie(
        COOKIE_NAME,
        token,
        httponly=True,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    return MensajeRespuesta(message="Login exitoso")


@router.post("/logout", response_model=MensajeRespuesta)
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")
    return MensajeRespuesta(message="Sesion cerrada")


@router.get("/me", response_model=UserPublic)
def me(usuario: CurrentUser):
    return usuario
