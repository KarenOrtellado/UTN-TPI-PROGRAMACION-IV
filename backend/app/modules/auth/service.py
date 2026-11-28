from fastapi import HTTPException, status

from app.core.security import create_access_token, verify_password
from app.modules.usuarios.service import MSG_DESACTIVADA
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class AuthService:
    def login(self, username: str, password: str) -> str:
        """Devuelve el JWT. 401 credenciales incorrectas; 400 cuenta desactivada."""
        with UsuarioUnitOfWork() as uow:
            usuario = uow.usuarios.get_by_username(username)
            if usuario is None or not verify_password(password, usuario.hashed_password):
                raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Credenciales incorrectas")
            if usuario.disabled:
                raise HTTPException(status.HTTP_400_BAD_REQUEST, MSG_DESACTIVADA)
            return create_access_token(usuario.username)


def get_auth_service() -> AuthService:
    return AuthService()
