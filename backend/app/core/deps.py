"""Dependencias de seguridad: get_current_user, get_current_active_user y require_role."""
from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import COOKIE_NAME, decode_access_token
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import MSG_DESACTIVADA, UsuarioService, get_usuario_service


class OAuth2ConCookie(OAuth2PasswordBearer):
    """Lee el JWT de la cookie HttpOnly; si no hay, del header Authorization (boton Authorize de /docs)."""

    async def __call__(self, request: Request) -> str | None:
        return request.cookies.get(COOKIE_NAME) or await super().__call__(request)


oauth2_scheme = OAuth2ConCookie(tokenUrl="/api/v1/auth/token", auto_error=False)


def get_current_user(
    token: Annotated[str | None, Depends(oauth2_scheme)],
    service: Annotated[UsuarioService, Depends(get_usuario_service)],
) -> UserPublic:
    error = HTTPException(status.HTTP_401_UNAUTHORIZED, "No autenticado o sesion vencida")
    if not token:
        raise error
    username = decode_access_token(token)
    usuario = service.get_by_username(username) if username else None
    if usuario is None:
        raise error
    return usuario


def get_current_active_user(usuario: Annotated[UserPublic, Depends(get_current_user)]) -> UserPublic:
    if usuario.disabled:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, MSG_DESACTIVADA)
    return usuario


def require_role(roles: list[str]):
    def verificar(usuario: Annotated[UserPublic, Depends(get_current_active_user)]) -> UserPublic:
        if usuario.role not in roles:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "No tenes permisos para esta operacion")
        return usuario

    return verificar


CurrentUser = Annotated[UserPublic, Depends(get_current_active_user)]
AdminUser = Annotated[UserPublic, Depends(require_role(["admin"]))]
