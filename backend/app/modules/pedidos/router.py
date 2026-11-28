from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import AdminUser, CurrentUser
from app.modules.pedidos.schemas import (
    CambioEstado,
    EstadoPedido,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoEncontrado,
    ReglaDeNegocio,
    get_pedido_service,
)

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])
Service = Annotated[PedidoService, Depends(get_pedido_service)]


def _traducir(error: Exception) -> HTTPException:
    """Excepcion de dominio -> HTTPException (404 / 403 / 400)."""
    if isinstance(error, (PedidoNoEncontrado, ProductoNoEncontrado)):
        mensaje = str(error) or "Pedido no encontrado"
        return HTTPException(status.HTTP_404_NOT_FOUND, mensaje)
    if isinstance(error, PedidoAjeno):
        return HTTPException(status.HTTP_403_FORBIDDEN, "El pedido pertenece a otro usuario")
    return HTTPException(status.HTTP_400_BAD_REQUEST, str(error))


ERRORES = (PedidoNoEncontrado, ProductoNoEncontrado, PedidoAjeno, ReglaDeNegocio)


@router.post("", response_model=PedidoRead, status_code=status.HTTP_201_CREATED)
def crear(datos: PedidoCreate, usuario: CurrentUser, service: Service):
    try:
        return service.crear(datos, usuario)
    except ERRORES as e:
        raise _traducir(e)


@router.get("", response_model=PedidosPaginados)
def listar(
    usuario: CurrentUser,
    service: Service,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    estado: EstadoPedido | None = None,
):
    return service.listar(usuario, estado, skip, limit)


# /resumen se declara ANTES de /{pedido_id}: si no, FastAPI intentaria leer "resumen" como un id
@router.get("/resumen", response_model=ResumenPedidos)
def resumen(_: AdminUser, service: Service):
    return service.resumen()


@router.get("/{pedido_id}", response_model=PedidoRead)
def detalle(pedido_id: int, usuario: CurrentUser, service: Service):
    try:
        return service.obtener(pedido_id, usuario)
    except ERRORES as e:
        raise _traducir(e)


@router.patch("/{pedido_id}/estado", response_model=PedidoRead)
def cambiar_estado(pedido_id: int, datos: CambioEstado, _: AdminUser, service: Service):
    try:
        return service.cambiar_estado(pedido_id, datos.estado)
    except ERRORES as e:
        raise _traducir(e)


@router.patch("/{pedido_id}/cancelar", response_model=PedidoRead)
def cancelar(pedido_id: int, usuario: CurrentUser, service: Service):
    try:
        return service.cancelar(pedido_id, usuario)
    except ERRORES as e:
        raise _traducir(e)
