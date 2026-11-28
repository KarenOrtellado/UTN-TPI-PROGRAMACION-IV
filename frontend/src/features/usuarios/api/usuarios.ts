import { api } from '@/shared/api/axiosInstance'
import type { Usuario } from '@/features/auth/types/auth'

export async function listarUsuarios(): Promise<Usuario[]> {
  const { data } = await api.get<Usuario[]>('/admin/usuarios')
  return data
}

export async function cambiarEstadoUsuario(id: number, activar: boolean): Promise<Usuario> {
  const { data } = await api.post<Usuario>(`/admin/usuarios/${id}/${activar ? 'activar' : 'desactivar'}`)
  return data
}
