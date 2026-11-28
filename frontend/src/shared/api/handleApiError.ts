import axios from 'axios'

// Convierte el `detail` de la API en un mensaje legible para la pantalla.
export function handleApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor. Revisá que el backend esté levantado.'
    const detail: unknown = (error.response.data as { detail?: unknown } | undefined)?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      // 422 de FastAPI: lista de { loc, msg }
      return detail
        .map((d) => (typeof d === 'object' && d !== null && 'msg' in d ? String((d as { msg: unknown }).msg) : ''))
        .filter(Boolean)
        .join(' · ')
    }
  }
  return 'Ocurrió un error inesperado. Probá de nuevo.'
}
