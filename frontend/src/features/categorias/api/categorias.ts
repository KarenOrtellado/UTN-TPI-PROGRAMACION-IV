import { api } from '@/shared/api/axiosInstance'
import type { Categoria, CategoriaFormData } from '../types/categoria'

export async function listarCategorias(): Promise<Categoria[]> {
  const { data } = await api.get<Categoria[]>('/categories', { params: { limit: 100 } })
  return data
}

export async function crearCategoria(datos: CategoriaFormData): Promise<Categoria> {
  const { data } = await api.post<Categoria>('/categories', datos)
  return data
}

export async function actualizarCategoria(id: number, datos: CategoriaFormData): Promise<Categoria> {
  const { data } = await api.put<Categoria>(`/categories/${id}`, datos)
  return data
}

export async function eliminarCategoria(id: number): Promise<void> {
  await api.delete(`/categories/${id}`)
}
