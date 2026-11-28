from fastapi import HTTPException, status

from app.core.security import hash_password
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserCreate, UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork

MSG_DESACTIVADA = "Cuenta de usuario desactivada"


class UsuarioService:
    """En usuarios/auth se admite lanzar HTTPException desde el Service."""

    def registrar(self, datos: UserCreate, role: str = "user") -> UserPublic:
        with UsuarioUnitOfWork() as uow:
            if uow.usuarios.get_by_username(datos.username) or uow.usuarios.get_by_email(datos.email):
                raise HTTPException(status.HTTP_409_CONFLICT, "El username o el email ya existen")
            usuario = uow.usuarios.add(
                Usuario(
                    username=datos.username,
                    full_name=datos.full_name,
                    email=datos.email,
                    hashed_password=hash_password(datos.password),
                    role=role,
                )
            )
            return UserPublic.model_validate(usuario)

    def get_by_username(self, username: str) -> UserPublic | None:
        with UsuarioUnitOfWork() as uow:
            usuario = uow.usuarios.get_by_username(username)
            return UserPublic.model_validate(usuario) if usuario else None

    def listar(self) -> list[UserPublic]:
        with UsuarioUnitOfWork() as uow:
            return [UserPublic.model_validate(u) for u in uow.usuarios.list_all()]

    def _cambiar_estado(self, usuario_id: int, disabled: bool, actor_id: int) -> UserPublic:
        with UsuarioUnitOfWork() as uow:
            usuario = uow.usuarios.get_by_id(usuario_id)
            if usuario is None:
                raise HTTPException(status.HTTP_404_NOT_FOUND, "Usuario no encontrado")
            if disabled and usuario.id == actor_id:
                raise HTTPException(status.HTTP_400_BAD_REQUEST, "No podes desactivarte a vos mismo")
            usuario.disabled = disabled  # idempotente: 200 aunque no cambie
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)

    def activar(self, usuario_id: int, actor_id: int) -> UserPublic:
        return self._cambiar_estado(usuario_id, False, actor_id)

    def desactivar(self, usuario_id: int, actor_id: int) -> UserPublic:
        return self._cambiar_estado(usuario_id, True, actor_id)


def get_usuario_service() -> UsuarioService:
    return UsuarioService()
