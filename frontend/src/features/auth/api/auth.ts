import { api } from '@/shared/api/axiosInstance'
import type { RegisterData, Usuario } from '../types/auth'

export async function registrar(datos: RegisterData): Promise<Usuario> {
  const { data } = await api.post<Usuario>('/auth/register', datos)
  return data
}

// El login es un formulario OAuth2 (application/x-www-form-urlencoded)
export async function pedirLogin(username: string, password: string): Promise<void> {
  await api.post('/auth/token', new URLSearchParams({ username, password }))
}

export async function pedirLogout(): Promise<void> {
  await api.post('/auth/logout')
}

export async function obtenerPerfil(): Promise<Usuario> {
  const { data } = await api.get<Usuario>('/auth/me')
  return data
}
