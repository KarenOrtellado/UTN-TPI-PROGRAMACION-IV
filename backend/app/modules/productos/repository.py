from sqlalchemy import func
from sqlmodel import col, select

from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):
    model = Producto

    def search(
        self,
        nombre: str | None,
        categoria_id: int | None,
        disponible: bool | None,
        skip: int,
        limit: int,
    ) -> tuple[int, list[Producto]]:
        """Solo productos activos; busqueda por nombre sin distinguir mayusculas."""
        filtros = [Producto.activo == True]  # noqa: E712
        if nombre:
            filtros.append(func.lower(Producto.nombre).contains(nombre.strip().lower()))
        if categoria_id is not None:
            filtros.append(Producto.categoria_id == categoria_id)
        if disponible is not None:
            filtros.append(Producto.disponible == disponible)
        total = self.session.exec(select(func.count()).select_from(Producto).where(*filtros)).one()
        items = self.session.exec(
            select(Producto).where(*filtros).order_by(col(Producto.id)).offset(skip).limit(limit)
        ).all()
        return total, list(items)
