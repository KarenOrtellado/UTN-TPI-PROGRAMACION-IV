"""Unit of Work base: abre la sesion en __enter__; commit/rollback y close en __exit__."""
from types import TracebackType

from sqlmodel import Session

from app.core.database import session_factory


class UnitOfWork:
    session: Session

    def __enter__(self):
        self.session = session_factory()
        self._init_repositories()
        return self

    def _init_repositories(self) -> None:
        """Cada modulo crea aqui sus repositorios sobre la misma sesion."""

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc: BaseException | None,
        tb: TracebackType | None,
    ) -> None:
        try:
            if exc_type is None:
                self.session.commit()
            else:
                self.session.rollback()
        finally:
            self.session.close()
