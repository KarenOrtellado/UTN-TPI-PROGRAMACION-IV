import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cambiarEstadoUsuario, listarUsuarios } from '../api/usuarios'

export const usuariosKey = ['usuarios'] as const

export function useUsuarios() {
  return useQuery({ queryKey: usuariosKey, queryFn: listarUsuarios })
}

export function useCambiarEstadoUsuario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, activar }: { id: number; activar: boolean }) => cambiarEstadoUsuario(id, activar),
    onSuccess: () => qc.invalidateQueries({ queryKey: usuariosKey }),
  })
}
