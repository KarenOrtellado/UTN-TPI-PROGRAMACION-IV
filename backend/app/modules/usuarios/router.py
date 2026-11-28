from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.deps import AdminUser
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService, get_usuario_service

router = APIRouter(prefix="/admin/usuarios", tags=["Usuarios (admin)"])
Service = Annotated[UsuarioService, Depends(get_usuario_service)]


@router.get("", response_model=list[UserPublic])
def listar(_: AdminUser, service: Service):
    return service.listar()


@router.post("/{usuario_id}/activar", response_model=UserPublic)
def activar(usuario_id: int, admin: AdminUser, service: Service):
    return service.activar(usuario_id, admin.id)


@router.post("/{usuario_id}/desactivar", response_model=UserPublic)
def desactivar(usuario_id: int, admin: AdminUser, service: Service):
    return service.desactivar(usuario_id, admin.id)
