from sqlalchemy import func
from sqlmodel import select

from app.core.base_repository import BaseRepository
from app.modules.categorias.models import Categoria


class CategoriaRepository(BaseRepository[Categoria]):
    model = Categoria

    def get_by_nombre(self, nombre: str) -> Categoria | None:
        """Busca entre TODAS (activas e inactivas) sin distinguir mayusculas: la baja logica no libera el nombre."""
        stmt = select(Categoria).where(func.lower(Categoria.nombre) == nombre.strip().lower())
        return self.session.exec(stmt).first()

    def list_activas(self, skip: int, limit: int) -> list[Categoria]:
        stmt = select(Categoria).where(Categoria.activo == True).order_by(Categoria.id)  # noqa: E712
        return list(self.session.exec(stmt.offset(skip).limit(limit)).all())
