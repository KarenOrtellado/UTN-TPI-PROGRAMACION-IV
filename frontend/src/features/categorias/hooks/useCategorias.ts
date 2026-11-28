import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { actualizarCategoria, crearCategoria, eliminarCategoria, listarCategorias } from '../api/categorias'
import type { CategoriaFormData } from '../types/categoria'

export const categoriasKey = ['categorias'] as const

export function useCategorias() {
  return useQuery({ queryKey: categoriasKey, queryFn: listarCategorias })
}

export function useGuardarCategoria() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, datos }: { id: number | null; datos: CategoriaFormData }) =>
      id === null ? crearCategoria(datos) : actualizarCategoria(id, datos),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoriasKey }),
  })
}

export function useEliminarCategoria() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: eliminarCategoria,
    // la baja de una categoria tambien da de baja sus productos
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: categoriasKey }), qc.invalidateQueries({ queryKey: ['productos'] })]),
  })
}
