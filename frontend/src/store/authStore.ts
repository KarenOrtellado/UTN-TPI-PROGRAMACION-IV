import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { obtenerPerfil, pedirLogin, pedirLogout } from '@/features/auth/api/auth'
import type { Usuario } from '@/features/auth/types/auth'
import { setSesionInvalidaHandler } from '@/shared/api/axiosInstance'

interface AuthState {
  usuario: Usuario | null
  cargando: boolean // true mientras checkSession confirma la sesion con el backend
  login: (username: string, password: string) => Promise<Usuario>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
  limpiarSesion: () => void
}

// Se persiste SOLO `usuario` (nombre, email y rol para pintar la interfaz):
// el token nunca pasa por JavaScript, viaja en la cookie HttpOnly.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,

      login: async (username, password) => {
        await pedirLogin(username, password) // el backend responde con la cookie
        const usuario = await obtenerPerfil()
        set({ usuario })
        return usuario
      },

      logout: async () => {
        try {
          await pedirLogout()
        } finally {
          set({ usuario: null })
        }
      },

      // Se llama una sola vez al montar la aplicacion (App.tsx)
      checkSession: async () => {
        set({ cargando: true })
        try {
          set({ usuario: await obtenerPerfil() })
        } catch {
          set({ usuario: null })
        } finally {
          set({ cargando: false })
        }
      },

      limpiarSesion: () => set({ usuario: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ usuario: state.usuario }),
    },
  ),
)

// El interceptor de Axios avisa aca cuando la sesion deja de ser valida
setSesionInvalidaHandler(() => useAuthStore.getState().limpiarSesion())
