from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.core.deps import AdminUser
from app.modules.categorias.service import CategoriaNoEncontrada
from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoRead,
    ProductosPaginados,
    ProductoStockUpdate,
    ProductoUpdate,
)
from app.modules.productos.service import ProductoNoEncontrado, ProductoService, get_producto_service

router = APIRouter(prefix="/productos", tags=["Productos"])
Service = Annotated[ProductoService, Depends(get_producto_service)]


def _404(detalle: str) -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, detalle)


@router.get("", response_model=ProductosPaginados)
def listar(
    service: Service,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = None,
    categoria_id: int | None = None,
    disponible: bool | None = None,
):
    return service.listar(skip, limit, search, categoria_id, disponible)


@router.get("/{producto_id}", response_model=ProductoRead)
def detalle(producto_id: int, service: Service):
    try:
        return service.obtener(producto_id)
    except ProductoNoEncontrado:
        raise _404("Producto no encontrado")


@router.post("", response_model=ProductoRead, status_code=status.HTTP_201_CREATED)
def crear(datos: ProductoCreate, _: AdminUser, service: Service):
    try:
        return service.crear(datos)
    except CategoriaNoEncontrada:
        raise _404("La categoria no existe o esta dada de baja")


@router.put("/{producto_id}", response_model=ProductoRead)
def actualizar(producto_id: int, datos: ProductoUpdate, _: AdminUser, service: Service):
    try:
        return service.actualizar(producto_id, datos)
    except ProductoNoEncontrado:
        raise _404("Producto no encontrado")
    except CategoriaNoEncontrada:
        raise _404("La categoria no existe o esta dada de baja")


@router.patch("/{producto_id}/stock", response_model=ProductoRead)
def actualizar_stock(producto_id: int, datos: ProductoStockUpdate, _: AdminUser, service: Service):
    try:
        return service.actualizar_stock(producto_id, datos)
    except ProductoNoEncontrado:
        raise _404("Producto no encontrado")


@router.delete("/{producto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar(producto_id: int, _: AdminUser, service: Service):
    try:
        service.eliminar(producto_id)
    except ProductoNoEncontrado:
        raise _404("Producto no encontrado")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
