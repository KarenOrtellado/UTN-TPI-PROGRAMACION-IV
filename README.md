# Food Store — Trabajo Práctico Integrador (Programación 4)

Aplicación web completa para un negocio de comidas: **backend** FastAPI + SQLModel y **frontend** React + TypeScript.

**Alumna:** Karen Vanessa Ortellado · Legajo 100766 · UTN — Tecnicatura Universitaria en Programación a Distancia

- Repositorio: `https://github.com/KarenOrtellado/UTN-TPI-PROGRAMACION-IV.git`
- Video de demostración (10–15 min): `https://youtu.be/w_p8Fa6msDk`

## Requisitos

| Herramienta | Versión | Para qué |
|---|---|---|
| Python | 3.11 a 3.13 (no 3.14) | Backend |
| Node.js | 20.19 o superior | Frontend |
| pnpm | 9 o superior (`npm install -g pnpm`) | Paquetes del frontend |
| PostgreSQL | 15 o superior (**opcional**) | Por defecto se usa SQLite, que no necesita instalación |

## 1. Backend (puerto 8000)

Desde la carpeta `backend/`:

```bash
# 1) Entorno virtual
python -m venv venv
#    Windows (PowerShell):  venv\Scripts\Activate.ps1
#    Windows (cmd):         venv\Scripts\activate.bat
#    macOS / Linux:         source venv/bin/activate

# 2) Dependencias (versiones fijadas)
pip install -r requirements.txt

# 3) Variables de entorno
#    Windows: copy .env.example .env      macOS / Linux: cp .env.example .env

# 4) Datos iniciales (idempotente: se puede repetir sin duplicar)
python -m app.db.seed

# 5) Servidor
uvicorn app.main:app --reload
```

Documentación interactiva: http://localhost:8000/docs y http://localhost:8000/redoc

### Variables de entorno (`backend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a la base | `sqlite:///./foodstore.db` (desarrollo) · `postgresql://user:pass@localhost:5432/foodstore_db` |
| `SECRET_KEY` | Firma del JWT, mínimo 32 caracteres | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo del JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración de la cookie y del token | `30` |
| `FRONTEND_ORIGIN` | Origen permitido en CORS | `http://localhost:5173` |

Para usar PostgreSQL: crear la base (`CREATE DATABASE foodstore_db;`), poner su URL en `DATABASE_URL` y repetir los pasos 4 y 5. Las tablas se crean solas al iniciar.

### Usuarios del seed

| Rol | Usuario | Contraseña |
|---|---|---|
| admin | `admin` | `Admin1234!` |
| user (de prueba) | `cliente` | `Cliente1234!` |

El seed también carga 3 categorías (Pizzas, Hamburguesas, Bebidas) y 8 productos con stock. Cualquiera puede registrarse desde la web (rol `user`).

## 2. Frontend (puerto 5173)

Desde la carpeta `frontend/` (con el backend ya levantado):

```bash
# Windows: copy .env.example .env      macOS / Linux: cp .env.example .env
pnpm install
pnpm build     # verifica los tipos (TypeScript strict) y compila
pnpm dev       # http://localhost:5173
```

Variable (`frontend/.env`): `VITE_API_URL=http://localhost:8000/api/v1`

## 3. Cómo probarlo (recorrido sugerido)

1. Abrir http://localhost:5173: el catálogo es público (búsqueda, filtro por categoría, paginación).
2. Agregar productos al carrito (se conserva al recargar) → «Confirmar pedido» te pide iniciar sesión.
3. Registrarse y entrar como cliente → completar dirección y forma de pago → «Mis pedidos»: ver detalle y cancelar un pedido PENDIENTE (el stock vuelve).
4. Cerrar sesión y entrar como `admin` → «Panel admin»: resumen, ABM de categorías y productos (stock/disponibilidad), pedidos (avanzar o cancelar según la máquina de estados) y usuarios (activar/desactivar).

Verificación automática de la API (con el backend levantado y el seed cargado): `pip install httpx` y `python tests/verificar_api.py`.

## Arquitectura

### Backend (`backend/app`)

```
core/        config, database, security (bcrypt + JWT), deps (get_current_user, get_current_active_user,
             require_role), unit_of_work (base), base_repository (BaseRepository[T])
modules/     auth · usuarios · categorias · productos · pedidos
             (router → service → unit_of_work → repository → models; schemas aparte)
db/seed.py   datos iniciales idempotentes
main.py      FastAPI + CORS con credenciales + routers bajo /api/v1
```

- **Capas:** el Router valida con schemas y traduce excepciones de dominio a `HTTPException`; el Service aplica las reglas con `with self.uow as uow:`; el Unit of Work hace commit/rollback en `__exit__`; el Repository solo consulta. Ningún Service ni Router llama a `session.commit()`.
- **Sesión:** JWT en cookie **HttpOnly** `access_token` (30 min). El cuerpo del login no incluye el token.
- **Reglas de negocio:** RN-01 a RN-06 en `modules/pedidos/service.py` (creación transaccional con descuento de stock, máquina de estados, restitución al cancelar, permisos por dueño/rol, líneas inmutables con copia de nombre y precio).

### Frontend (`frontend/src`)

```
shared/      api (axiosInstance + interceptor, handleApiError, queryClient) · ui · components · layout
features/    auth · categorias · productos · usuarios · pedidos   (pages · components · hooks · api · types)
store/       authStore (Zustand + persist/partialize: solo `usuario`) · cartStore (Zustand + persist)
routes/      AppRouter · ProtectedRoute (/login sin sesión, /unauthorized sin rol)
```

- TanStack Query para el estado del servidor (con invalidación), TanStack Form en los formularios, TanStack Table en el panel admin, Zustand para sesión y carrito.
- Axios con `withCredentials` e interceptor: ante 401 (fuera de `/auth/token` y `/auth/me`) o 400 «Cuenta de usuario desactivada» limpia el `authStore`.
- La única llamada en `useEffect` es `checkSession` al montar la aplicación.

## Entrega

`.zip` sin `node_modules`, `venv` ni `.env`; `backend/.env.example` y `frontend/.env.example` completos.
