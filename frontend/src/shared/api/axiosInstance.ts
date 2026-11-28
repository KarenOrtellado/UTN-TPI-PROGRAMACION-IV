import axios from 'axios'

// Cliente HTTP unico. withCredentials hace que el navegador adjunte la cookie
// HttpOnly con el JWT en cada peticion: el frontend nunca lee ni guarda el token.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1',
  withCredentials: true,
})

// Quien maneja la sesion (authStore) registra aca que hacer cuando la sesion
// deja de ser valida. Asi este archivo no depende del store (sin ciclos).
let alSesionInvalida: () => void = () => {}
export function setSesionInvalidaHandler(handler: () => void) {
  alSesionInvalida = handler
}

const MENSAJE_DESACTIVADA = 'Cuenta de usuario desactivada'

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      const { status, data } = error.response
      const url = error.config?.url ?? ''
      const esLoginOMe = url.includes('/auth/token') || url.includes('/auth/me')
      const detail = (data as { detail?: unknown } | undefined)?.detail
      // 401 fuera de login y /me = sesion vencida; 400 "cuenta desactivada" = el admin lo dio de baja
      if ((status === 401 && !esLoginOMe) || (status === 400 && detail === MENSAJE_DESACTIVADA)) {
        alSesionInvalida()
      }
    }
    return Promise.reject(error)
  },
)
