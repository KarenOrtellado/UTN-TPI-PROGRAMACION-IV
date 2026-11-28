import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import Button from '@/shared/ui/Button'

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white text-orange-700' : 'text-orange-50 hover:bg-orange-700'}`

// Nombre y rol del usuario, "Cerrar sesión" y acceso al panel solo para admin.
function Navbar() {
  const usuario = useAuthStore((s) => s.usuario)
  const logout = useAuthStore((s) => s.logout)
  const cantidad = useCartStore((s) => s.items.reduce((suma, i) => suma + i.cantidad, 0))
  const navigate = useNavigate()

  async function cerrarSesion() {
    await logout().catch(() => undefined) // aunque falle la red, la sesion local se limpia
    navigate('/login')
  }

  return (
    <header className="bg-orange-600 shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        <NavLink to="/" className="mr-3 text-lg font-bold text-white">
          🍕 Food Store
        </NavLink>
        <nav aria-label="Principal" className="flex flex-1 flex-wrap items-center gap-1">
          <NavLink to="/" end className={link}>
            Catálogo
          </NavLink>
          <NavLink to="/carrito" className={link}>
            Carrito{cantidad > 0 && <span data-testid="cart-count" className="ml-1.5 rounded-full bg-white px-1.5 text-xs font-bold text-orange-700">{cantidad}</span>}
          </NavLink>
          {usuario && (
            <NavLink to="/mis-pedidos" className={link}>
              Mis pedidos
            </NavLink>
          )}
          {usuario?.role === 'admin' && (
            <NavLink to="/admin/resumen" className={({ isActive }) => link({ isActive })}>
              Panel admin
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-3 text-sm text-white">
          {usuario ? (
            <>
              <span data-testid="usuario-navbar">{usuario.full_name}</span>
              <span className="rounded bg-orange-800 px-2 py-0.5 text-xs font-semibold uppercase">{usuario.role}</span>
              <Button variante="secundario" pequeno onClick={() => void cerrarSesion()}>
                Cerrar sesión
              </Button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link}>
                Iniciar sesión
              </NavLink>
              <NavLink to="/register" className={link}>
                Registrarse
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
