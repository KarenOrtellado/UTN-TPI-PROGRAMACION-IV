"""Carga datos iniciales (idempotente): usuarios, categorias y productos.

Uso (desde backend/):  python -m app.db.seed
"""
from sqlmodel import Session, select

from app.core.database import create_all_tables, engine
from app.core.security import hash_password
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.usuarios.models import Usuario

USUARIOS = [
    # username, nombre, email, password, rol
    ("admin", "Administrador", "admin@foodstore.com", "Admin1234!", "admin"),
    ("cliente", "Cliente de Prueba", "cliente@foodstore.com", "Cliente1234!", "user"),
]

CATEGORIAS = {
    "Pizzas": "Pizzas artesanales al horno",
    "Hamburguesas": "Hamburguesas de carne y vegetarianas",
    "Bebidas": "Gaseosas, aguas y jugos",
}

PRODUCTOS = [
    # nombre, descripcion, precio, categoria, stock
    ("Pizza Muzzarella", "Salsa de tomate y muzzarella", 8500, "Pizzas", 20),
    ("Pizza Napolitana", "Muzzarella, tomate y ajo", 9500, "Pizzas", 15),
    ("Pizza Fugazzeta", "Cebolla y muzzarella", 9800, "Pizzas", 12),
    ("Hamburguesa Clasica", "Carne, lechuga, tomate y queso", 7200, "Hamburguesas", 25),
    ("Hamburguesa Doble", "Doble carne y cheddar", 9100, "Hamburguesas", 18),
    ("Hamburguesa Vegetariana", "Medallon de lentejas", 7800, "Hamburguesas", 10),
    ("Gaseosa 500 ml", "Cola, lima o naranja", 1800, "Bebidas", 50),
    ("Agua mineral 500 ml", "Sin gas", 1300, "Bebidas", 40),
]


def run() -> None:
    create_all_tables()
    with Session(engine) as session:
        for username, nombre, email, password, rol in USUARIOS:
            if not session.exec(select(Usuario).where(Usuario.username == username)).first():
                session.add(
                    Usuario(
                        username=username,
                        full_name=nombre,
                        email=email,
                        hashed_password=hash_password(password),
                        role=rol,
                    )
                )
        session.commit()

        categorias: dict[str, Categoria] = {}
        for nombre, descripcion in CATEGORIAS.items():
            cat = session.exec(select(Categoria).where(Categoria.nombre == nombre)).first()
            if cat is None:
                cat = Categoria(nombre=nombre, descripcion=descripcion)
                session.add(cat)
                session.commit()
                session.refresh(cat)
            categorias[nombre] = cat

        for nombre, descripcion, precio, cat, stock in PRODUCTOS:
            if not session.exec(select(Producto).where(Producto.nombre == nombre)).first():
                session.add(
                    Producto(
                        nombre=nombre,
                        descripcion=descripcion,
                        precio_base=precio,
                        stock=stock,
                        categoria_id=categorias[cat].id,
                    )
                )
        session.commit()
    print("Seed listo: usuarios admin y cliente, 3 categorias y 8 productos.")


if __name__ == "__main__":
    run()
