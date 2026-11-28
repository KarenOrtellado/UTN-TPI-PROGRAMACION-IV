import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import type { Usuario } from '@/features/auth/types/auth'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import Skeleton from '@/shared/components/Skeleton'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { useAuthStore } from '@/store/authStore'
import { useCambiarEstadoUsuario, useUsuarios } from '../hooks/useUsuarios'

function AdminUsuariosPage() {
  const yo = useAuthStore((s) => s.usuario)
  const usuarios = useUsuarios()
  const cambiar = useCambiarEstadoUsuario()
  const [error, setError] = useState<string | null>(null)

  async function alternar(u: Usuario) {
    setError(null)
    try {
      await cambiar.mutateAsync({ id: u.id, activar: u.disabled })
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Usuario, unknown>[] = [
    { accessorKey: 'username', header: 'Usuario' },
    { accessorKey: 'full_name', header: 'Nombre' },
    { accessorKey: 'email', header: 'Email' },
    { accessorKey: 'role', header: 'Rol' },
    {
      accessorKey: 'disabled',
      header: 'Estado',
      cell: ({ row }) => (
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${row.original.disabled ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
          {row.original.disabled ? 'Desactivado' : 'Activo'}
        </span>
      ),
    },
    {
      id: 'acciones',
      header: () => <span className="block text-right">Acciones</span>,
      enableSorting: false,
      cell: ({ row }) => {
        const u = row.original
        // El boton Desactivar no se muestra en la fila del usuario de la sesion
        if (!u.disabled && u.id === yo?.id) return <span className="block text-right text-xs text-slate-400">Tu cuenta</span>
        return (
          <div className="flex justify-end">
            <Button variante={u.disabled ? 'secundario' : 'peligro'} pequeno disabled={cambiar.isPending} onClick={() => void alternar(u)}>
              {u.disabled ? 'Activar' : 'Desactivar'}
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Usuarios</h1>
      {error && <EstadoError mensaje={error} />}
      <Card className="mt-3">
        {usuarios.isPending ? (
          <div className="p-4"><Skeleton filas={4} /></div>
        ) : usuarios.isError ? (
          <div className="p-4"><EstadoError mensaje={handleApiError(usuarios.error)} onReintentar={() => void usuarios.refetch()} /></div>
        ) : (
          <DataTable data={usuarios.data} columns={columnas} vacio="No hay usuarios." placeholderBusqueda="Buscar usuario..." />
        )}
      </Card>
    </section>
  )
}

export default AdminUsuariosPage
