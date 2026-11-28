"""Verificacion manual de la API contra un servidor ya levantado (con el seed cargado).

    python tests/verificar_api.py        # (requiere: pip install httpx)

Usa un username aleatorio para poder correrse varias veces.
"""
import secrets
import sys

import httpx

BASE = "http://localhost:8000/api/v1"
fallos = 0


def chequear(nombre: str, condicion: bool, extra: str = "") -> None:
    global fallos
    print(("OK   " if condicion else "FALLA"), nombre, extra if not condicion else "")
    fallos += 0 if condicion else 1


def cliente() -> httpx.Client:
    return httpx.Client(base_url=BASE)


def login(c: httpx.Client, user: str, pw: str) -> httpx.Response:
    return c.post("/auth/token", data={"username": user, "password": pw})


admin, user, anon = cliente(), cliente(), cliente()
sufijo = secrets.token_hex(3)
uname = f"test_{sufijo}"

# ---- auth
r = anon.post("/auth/register", json={"username": uname, "full_name": "Test User", "email": f"{uname}@t.com", "password": "Clave1234"})
chequear("register 201 sin hashed_password", r.status_code == 201 and "hashed_password" not in r.text and r.json()["role"] == "user", r.text)
uid = r.json()["id"]
chequear("register duplicado 409", anon.post("/auth/register", json={"username": uname, "full_name": "X Y", "email": "otro@t.com", "password": "Clave1234"}).status_code == 409)
chequear("register password corta 422", anon.post("/auth/register", json={"username": "abcd", "full_name": "X Y", "email": "a@b.com", "password": "123"}).status_code == 422)
chequear("login credenciales malas 401", login(anon, uname, "mala").status_code == 401)
r = login(user, uname, "Clave1234")
chequear("login 200 con cookie HttpOnly y sin token en el cuerpo", r.status_code == 200 and r.json() == {"message": "Login exitoso"} and "httponly" in r.headers["set-cookie"].lower(), r.text)
chequear("/me con sesion", user.get("/auth/me").json()["username"] == uname)
chequear("/me sin sesion 401", anon.get("/auth/me").status_code == 401)
login(admin, "admin", "Admin1234!")

# ---- usuarios (admin)
chequear("listar usuarios: user 403", user.get("/admin/usuarios").status_code == 403)
chequear("listar usuarios: anonimo 401", anon.get("/admin/usuarios").status_code == 401)
chequear("listar usuarios: admin 200", admin.get("/admin/usuarios").status_code == 200)
yo = admin.get("/auth/me").json()["id"]
chequear("admin no puede desactivarse 400", admin.post(f"/admin/usuarios/{yo}/desactivar").status_code == 400)
chequear("desactivar inexistente 404", admin.post("/admin/usuarios/99999/desactivar").status_code == 404)

# ---- categorias
nombre_cat = f"Cat {sufijo}"
chequear("crear categoria: user 403", user.post("/categories", json={"nombre": nombre_cat}).status_code == 403)
r = admin.post("/categories", json={"nombre": nombre_cat, "descripcion": "d"})
chequear("crear categoria 201", r.status_code == 201, r.text)
cat = r.json()["id"]
chequear("categoria duplicada 409", admin.post("/categories", json={"nombre": nombre_cat}).status_code == 409)
chequear("categoria duplicada con otras mayusculas 409", admin.post("/categories", json={"nombre": nombre_cat.upper()}).status_code == 409)
chequear("register con mayusculas distintas 409", anon.post("/auth/register", json={"username": uname.upper(), "full_name": "X Y", "email": "zz@t.com", "password": "Clave1234"}).status_code == 409)
chequear("categoria nombre corto 422", admin.post("/categories", json={"nombre": "a"}).status_code == 422)
chequear("PUT parcial conserva campos", admin.put(f"/categories/{cat}", json={"descripcion": "nueva"}).json()["nombre"] == nombre_cat)
otro = admin.post("/categories", json={"nombre": f"Otra {sufijo}"}).json()["id"]
chequear("PUT nombre repetido 409", admin.put(f"/categories/{otro}", json={"nombre": nombre_cat}).status_code == 409)
chequear("lista publica incluye la categoria", any(c["id"] == cat for c in anon.get("/categories").json()))

# ---- productos
r = admin.post("/productos", json={"nombre": "Prod A", "precio_base": 100, "stock": 5, "categoria_id": cat})
chequear("crear producto 201 con categoria anidada", r.status_code == 201 and r.json()["categoria"]["id"] == cat, r.text)
pa = r.json()["id"]
pb = admin.post("/productos", json={"nombre": "Prod B", "precio_base": 50, "stock": 10, "categoria_id": cat}).json()["id"]
pc = admin.post("/productos", json={"nombre": "Prod C", "precio_base": 10, "stock": 3, "disponible": False, "categoria_id": cat}).json()["id"]
chequear("producto con categoria inexistente 404", admin.post("/productos", json={"nombre": "Z Z", "precio_base": 1, "categoria_id": 99999}).status_code == 404)
chequear("precio negativo 422", admin.post("/productos", json={"nombre": "Z Z", "precio_base": -1, "categoria_id": cat}).status_code == 422)
r = anon.get("/productos", params={"search": "prod a", "categoria_id": cat})
chequear("busqueda por nombre sin mayusculas + total", r.json()["total"] == 1 and r.json()["items"][0]["id"] == pa, r.text)
chequear("filtro disponible=false", anon.get("/productos", params={"disponible": "false", "categoria_id": cat}).json()["total"] == 1)
r = anon.get("/productos", params={"categoria_id": cat, "limit": 2, "skip": 2})
chequear("paginacion skip/limit", r.json()["total"] == 3 and len(r.json()["items"]) == 1)
chequear("limit > 100 es 422", anon.get("/productos", params={"limit": 101}).status_code == 422)
chequear("PATCH stock", admin.patch(f"/productos/{pa}/stock", json={"stock": 5, "disponible": True}).json()["stock"] == 5)
chequear("PATCH stock negativo 422", admin.patch(f"/productos/{pa}/stock", json={"stock": -1, "disponible": True}).status_code == 422)
chequear("PUT producto cambia categoria a inexistente 404", admin.put(f"/productos/{pa}", json={"categoria_id": 99999}).status_code == 404)

# ---- pedidos RN-01..RN-06
def pedido(c, items, **kw):
    cuerpo = {"items": items, "forma_pago": "EFECTIVO", "direccion_entrega": "Calle Falsa 123", **kw}
    return c.post("/pedidos", json=cuerpo)

chequear("pedido sin sesion 401", pedido(anon, [{"producto_id": pa, "cantidad": 1}]).status_code == 401)
r = pedido(user, [{"producto_id": pa, "cantidad": 2}, {"producto_id": pb, "cantidad": 1}], notas="sin sal")
p = r.json()
chequear("RN-01 crea PENDIENTE con total y copias", r.status_code == 201 and p["estado"] == "PENDIENTE" and p["total"] == 250 and p["items"][0]["nombre_producto"] == "Prod A" and p["items"][0]["precio_unitario"] == 100, r.text)
stock = lambda i: anon.get(f"/productos/{i}").json()["stock"]
chequear("RN-01 descuenta stock", stock(pa) == 3 and stock(pb) == 9)
chequear("RN-05 precio del pedido no cambia si cambia el producto", (admin.put(f"/productos/{pa}", json={"precio_base": 999}), user.get(f"/pedidos/{p['id']}").json()["items"][0]["precio_unitario"])[1] == 100)
r = pedido(user, [{"producto_id": pb, "cantidad": 1}, {"producto_id": pa, "cantidad": 99}])
chequear("RN-01 stock insuficiente 400 y TODO se revierte", r.status_code == 400 and stock(pb) == 9 and stock(pa) == 3, r.text)
chequear("RN-01 producto repetido 400", pedido(user, [{"producto_id": pa, "cantidad": 1}, {"producto_id": pa, "cantidad": 1}]).status_code == 400)
chequear("RN-01 producto no disponible 400", pedido(user, [{"producto_id": pc, "cantidad": 1}]).status_code == 400)
chequear("RN-01 producto inexistente 404 (y no descuenta)", pedido(user, [{"producto_id": pb, "cantidad": 1}, {"producto_id": 99999, "cantidad": 1}]).status_code == 404 and stock(pb) == 9)
chequear("RN-06 forma de pago invalida 422", pedido(user, [{"producto_id": pa, "cantidad": 1}], forma_pago="TARJETA").status_code == 422)
chequear("RN-06 direccion corta 422", pedido(user, [{"producto_id": pa, "cantidad": 1}], direccion_entrega="abc").status_code == 422)
chequear("cantidad 0 422", pedido(user, [{"producto_id": pa, "cantidad": 0}]).status_code == 422)
chequear("pedido sin items 422", pedido(user, []).status_code == 422)

# RN-04 permisos
chequear("RN-04 user ve solo los suyos", all(x["usuario_id"] == uid for x in user.get("/pedidos").json()["items"]))
chequear("RN-04 admin ve todos", admin.get("/pedidos").json()["total"] >= 1)
otro_user = cliente(); otro = f"otro_{sufijo}"
otro_user.post("/auth/register", json={"username": otro, "full_name": "Otro User", "email": f"{otro}@t.com", "password": "Clave1234"}); login(otro_user, otro, "Clave1234")
chequear("RN-04 pedido ajeno 403", otro_user.get(f"/pedidos/{p['id']}").status_code == 403)
chequear("RN-04 cancelar ajeno 403", otro_user.patch(f"/pedidos/{p['id']}/cancelar").status_code == 403)
chequear("RN-04 admin ve cualquiera", admin.get(f"/pedidos/{p['id']}").status_code == 200)
chequear("pedido inexistente 404", user.get("/pedidos/99999").status_code == 404)
chequear("cambiar estado: user 403", user.patch(f"/pedidos/{p['id']}/estado", json={"estado": "EN_PREPARACION"}).status_code == 403)
chequear("estado invalido 422", admin.patch(f"/pedidos/{p['id']}/estado", json={"estado": "XX"}).status_code == 422)
chequear("filtro por estado", all(x["estado"] == "PENDIENTE" for x in admin.get("/pedidos", params={"estado": "PENDIENTE"}).json()["items"]))

# RN-02 / RN-03
chequear("RN-02 PENDIENTE->ENTREGADO invalida 400", admin.patch(f"/pedidos/{p['id']}/estado", json={"estado": "ENTREGADO"}).status_code == 400)
chequear("RN-02 PENDIENTE->EN_PREPARACION", admin.patch(f"/pedidos/{p['id']}/estado", json={"estado": "EN_PREPARACION"}).json()["estado"] == "EN_PREPARACION")
chequear("RN-04 cliente no cancela si no esta PENDIENTE (400)", user.patch(f"/pedidos/{p['id']}/cancelar").status_code == 400)
chequear("RN-02 EN_PREPARACION->ENTREGADO", admin.patch(f"/pedidos/{p['id']}/estado", json={"estado": "ENTREGADO"}).json()["estado"] == "ENTREGADO")
chequear("RN-02 terminal no admite cambios 400", admin.patch(f"/pedidos/{p['id']}/estado", json={"estado": "CANCELADO"}).status_code == 400)
r = pedido(user, [{"producto_id": pa, "cantidad": 3}, {"producto_id": pb, "cantidad": 2}]).json()
chequear("stock antes de cancelar", stock(pa) == 0 and stock(pb) == 7)
c = user.patch(f"/pedidos/{r['id']}/cancelar")
chequear("RN-03 cancelar dueño restituye stock", c.status_code == 200 and c.json()["estado"] == "CANCELADO" and stock(pa) == 3 and stock(pb) == 9, c.text)
chequear("RN-02 cancelado es terminal", admin.patch(f"/pedidos/{r['id']}/estado", json={"estado": "EN_PREPARACION"}).status_code == 400)
r2 = pedido(user, [{"producto_id": pb, "cantidad": 4}]).json()
admin.patch(f"/pedidos/{r2['id']}/estado", json={"estado": "EN_PREPARACION"})
chequear("RN-03 admin cancela EN_PREPARACION y restituye", admin.patch(f"/pedidos/{r2['id']}/estado", json={"estado": "CANCELADO"}).status_code == 200 and stock(pb) == 9)
chequear("RN-05 no hay PUT/DELETE de pedidos", admin.delete(f"/pedidos/{p['id']}").status_code == 405 and admin.put(f"/pedidos/{p['id']}", json={}).status_code == 405)

# resumen
chequear("resumen: user 403", user.get("/pedidos/resumen").status_code == 403)
res = admin.get("/pedidos/resumen").json()
chequear("resumen con todos los indicadores", set(res) == {"pendientes", "en_preparacion", "entregados", "cancelados", "pedidos_hoy", "ingresos_entregados"} and res["entregados"] >= 1 and res["ingresos_entregados"] >= 250 and res["pedidos_hoy"] >= 1, str(res))

# ---- baja logica
chequear("DELETE producto 204", admin.delete(f"/productos/{pc}").status_code == 204)
chequear("producto dado de baja: detalle 404", anon.get(f"/productos/{pc}").status_code == 404)
chequear("producto dado de baja: PUT/DELETE 404", admin.put(f"/productos/{pc}", json={"nombre": "xx yy"}).status_code == 404 and admin.delete(f"/productos/{pc}").status_code == 404)
chequear("DELETE categoria 204 y baja a sus productos", admin.delete(f"/categories/{cat}").status_code == 204 and anon.get("/productos", params={"categoria_id": cat}).json()["total"] == 0)
chequear("categoria dada de baja: detalle 404", anon.get(f"/categories/{cat}").status_code == 404)
chequear("baja de categoria NO libera el nombre (409)", admin.post("/categories", json={"nombre": nombre_cat}).status_code == 409)
chequear("producto en categoria de baja 404", admin.post("/productos", json={"nombre": "Z Z", "precio_base": 1, "categoria_id": cat}).status_code == 404)

# ---- desactivar usuario
chequear("desactivar usuario 200", admin.post(f"/admin/usuarios/{uid}/desactivar").json()["disabled"] is True)
chequear("desactivar es idempotente 200", admin.post(f"/admin/usuarios/{uid}/desactivar").status_code == 200)
chequear("sesion abierta de desactivado: 400 'Cuenta de usuario desactivada'", user.get("/auth/me").status_code == 400 and "desactivada" in user.get("/auth/me").json()["detail"])
chequear("login de desactivado 400", login(cliente(), uname, "Clave1234").status_code == 400)
chequear("activar 200 y vuelve a entrar", admin.post(f"/admin/usuarios/{uid}/activar").status_code == 200 and login(cliente(), uname, "Clave1234").status_code == 200)

# ---- logout
chequear("logout 200 borra cookie", user.post("/auth/logout").status_code == 200 and "access_token" in user.post("/auth/logout").headers["set-cookie"])
print("\nRESULTADO:", "TODO OK" if fallos == 0 else f"{fallos} fallos")
sys.exit(1 if fallos else 0)
