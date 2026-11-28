"""Fechas: se guardan siempre con zona horaria (UTC)."""
from datetime import datetime, timezone


def ahora() -> datetime:
    return datetime.now(timezone.utc)


def inicio_de_hoy() -> datetime:
    """00:00 de hoy en la hora local de la maquina, expresado en UTC."""
    return datetime.now().astimezone().replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc)
