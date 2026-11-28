import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import Skeleton from '@/shared/components/Skeleton'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { ConfirmarModal } from '@/shared/ui/Modal'
import CategoriaModal from '../components/CategoriaModal'
import { useCategorias, useEliminarCategoria, useGuardarCategoria } from '../hooks/useCategorias'
import type { Categoria, CategoriaFormData } from '../types/categoria'

function AdminCategoriasPage() {
  const categorias = useCategorias()
  const guardar = useGuardarCategoria()
  const eliminar = useEliminarCategoria()

  const [modal, setModal] = useState<{ categoria: Categoria | null } | null>(null)
  const [aEliminar, setAEliminar] = useState<Categoria | null>(null)
  const [errorForm, setErrorForm] = useState<string | null>(null)
  const [errorBaja, setErrorBaja] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  async function alGuardar(datos: CategoriaFormData) {
    setErrorForm(null)
    try {
      await guardar.mutateAsync({ id: modal?.categoria?.id ?? null, datos })
      setAviso(modal?.categoria ? 'Categoría actualizada.' : 'Categoría creada.')
      setModal(null)
    } catch (e) {
      setErrorForm(handleApiError(e)) // ej. 409 nombre duplicado
    }
  }

  async function alEliminar() {
    if (!aEliminar) return
    setErrorBaja(null)
    try {
      await eliminar.mutateAsync(aEliminar.id)
      setAviso(`Categoría "${aEliminar.nombre}" dada de baja junto con sus productos.`)
      setAEliminar(null)
    } catch (e) {
      setErrorBaja(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Categoria, unknown>[] = [
    { accessorKey: 'id', header: 'ID' },
    { accessorKey: 'nombre', header: 'Nombre' },
    { accessorKey: 'descripcion', header: 'Descripción', cell: ({ row }) => row.original.descripcion ?? '—' },
    {
      id: 'acciones',
      header: () => <span className="block text-right">Acciones</span>,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button variante="secundario" pequeno onClick={() => { setErrorForm(null); setModal({ categoria: row.original }) }}>
            Editar
          </Button>
          <Button variante="peligro" pequeno onClick={() => { setErrorBaja(null); setAEliminar(row.original) }}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ]

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categorías</h1>
        <Button onClick={() => { setErrorForm(null); setModal({ categoria: null }) }}>Nueva categoría</Button>
      </div>
      {aviso && <p role="status" className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{aviso}</p>}
      <Card>
        {categorias.isPending ? (
          <div className="p-4"><Skeleton filas={4} /></div>
        ) : categorias.isError ? (
          <div className="p-4"><EstadoError mensaje={handleApiError(categorias.error)} onReintentar={() => void categorias.refetch()} /></div>
        ) : (
          <DataTable data={categorias.data} columns={columnas} vacio="Todavía no hay categorías." placeholderBusqueda="Buscar categoría..." />
        )}
      </Card>

      {modal && (
        <CategoriaModal categoria={modal.categoria} error={errorForm} guardando={guardar.isPending} onGuardar={(d) => void alGuardar(d)} onCancelar={() => setModal(null)} />
      )}
      {aEliminar && (
        <ConfirmarModal
          titulo="Eliminar categoría"
          mensaje={`¿Dar de baja "${aEliminar.nombre}"? También se dan de baja todos sus productos.`}
          textoConfirmar="Eliminar"
          error={errorBaja}
          procesando={eliminar.isPending}
          onConfirmar={() => void alEliminar()}
          onCancelar={() => setAEliminar(null)}
        />
      )}
    </section>
  )
}

export default AdminCategoriasPage
