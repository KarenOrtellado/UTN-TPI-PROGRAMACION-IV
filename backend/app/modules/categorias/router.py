from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.core.deps import AdminUser
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.service import (
    CategoriaNoEncontrada,
    CategoriaService,
    NombreDuplicado,
    get_categoria_service,
)

router = APIRouter(prefix="/categories", tags=["Categorias"])
Service = Annotated[CategoriaService, Depends(get_categoria_service)]
NO_ENCONTRADA = "Categoria no encontrada"
DUPLICADA = "Ya existe una categoria con ese nombre"


@router.get("", response_model=list[CategoriaRead])
def listar(service: Service, skip: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=100)):
    return service.listar(skip, limit)


@router.get("/{categoria_id}", response_model=CategoriaRead)
def detalle(categoria_id: int, service: Service):
    try:
        return service.obtener(categoria_id)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADA)


@router.post("", response_model=CategoriaRead, status_code=status.HTTP_201_CREATED)
def crear(datos: CategoriaCreate, _: AdminUser, service: Service):
    try:
        return service.crear(datos)
    except NombreDuplicado:
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICADA)


@router.put("/{categoria_id}", response_model=CategoriaRead)
def actualizar(categoria_id: int, datos: CategoriaUpdate, _: AdminUser, service: Service):
    try:
        return service.actualizar(categoria_id, datos)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADA)
    except NombreDuplicado:
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICADA)


@router.delete("/{categoria_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar(categoria_id: int, _: AdminUser, service: Service):
    try:
        service.eliminar(categoria_id)
    except CategoriaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NO_ENCONTRADA)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
