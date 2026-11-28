import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Rol } from '@/features/auth/types/auth'
import { useAuthStore } from '@/store/authStore'

interface Props {
  rolesPermitidos?: Rol[]
}

// Sin sesion -> /login. Con sesion pero sin el rol -> /unauthorized.
// Mientras checkSession confirma la sesion se muestra un indicador.
// OJO: esto solo mejora la experiencia; la proteccion real esta en el backend (require_role).
function ProtectedRoute({ rolesPermitidos }: Props) {
  const usuario = useAuthStore((s) => s.usuario)
  const cargando = useAuthStore((s) => s.cargando)
  const location = useLocation()

  if (cargando) return <p role="status" className="py-16 text-center text-slate-500">Verificando sesión...</p>
  if (!usuario) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (rolesPermitidos && !rolesPermitidos.includes(usuario.role)) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}

export default ProtectedRoute
