"""Repositorio generico: acceso a datos sin reglas de negocio."""
from typing import Generic, TypeVar

from sqlmodel import Session, select

T = TypeVar("T")


class BaseRepository(Generic[T]):
    model: type[T]

    def __init__(self, session: Session) -> None:
        self.session = session

    def get_by_id(self, id: int) -> T | None:
        return self.session.get(self.model, id)

    def get_all(self, skip: int = 0, limit: int = 100) -> list[T]:
        return list(self.session.exec(select(self.model).offset(skip).limit(limit)).all())

    def add(self, entity: T) -> T:
        self.session.add(entity)
        self.session.flush()  # asigna el id sin confirmar la transaccion
        return entity

    def delete(self, entity: T) -> None:
        self.session.delete(entity)
        self.session.flush()
