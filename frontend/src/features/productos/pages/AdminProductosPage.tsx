import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import Skeleton from '@/shared/components/Skeleton'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { ConfirmarModal } from '@/shared/ui/Modal'
import { dinero } from '@/shared/utils/formato'
import ProductoModal from '../components/ProductoModal'
import StockModal from '../components/StockModal'
import { useActualizarStock, useEliminarProducto, useGuardarProducto, useProductos } from '../hooks/useProductos'
import type { Producto, ProductoFormData, StockFormData } from '../types/producto'

function AdminProductosPage() {
  // El panel pide limit=100 y pagina del lado del cliente (TanStack Table)
  const productos = useProductos({ skip: 0, limit: 100 })
  const categorias = useCategorias()
  const guardar = useGuardarProducto()
  const stock = useActualizarStock()
  const eliminar = useEliminarProducto()

  const [modal, setModal] = useState<{ producto: Producto | null } | null>(null)
  const [stockDe, setStockDe] = useState<Producto | null>(null)
  const [aEliminar, setAEliminar] = useState<Producto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  async function alGuardar(datos: ProductoFormData) {
    setError(null)
    try {
      await guardar.mutateAsync({ id: modal?.producto?.id ?? null, datos })
      setAviso(modal?.producto ? 'Producto actualizado.' : 'Producto creado.')
      setModal(null)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  async function alActualizarStock(datos: StockFormData) {
    if (!stockDe) return
    setError(null)
    try {
      await stock.mutateAsync({ id: stockDe.id, datos })
      setAviso(`Stock de "${stockDe.nombre}" actualizado.`)
      setStockDe(null)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  async function alEliminar() {
    if (!aEliminar) return
    setError(null)
    try {
      await eliminar.mutateAsync(aEliminar.id)
      setAviso(`Producto "${aEliminar.nombre}" dado de baja.`)
      setAEliminar(null)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  const columnas: ColumnDef<Producto, unknown>[] = [
    { accessorKey: 'id', header: 'ID' },
    { accessorKey: 'nombre', header: 'Nombre' },
    { id: 'categoria', header: 'Categoría', accessorFn: (p) => p.categoria.nombre },
    { accessorKey: 'precio_base', header: 'Precio', cell: ({ row }) => dinero(row.original.precio_base) },
    { accessorKey: 'stock', header: 'Stock' },
    {
      accessorKey: 'disponible',
      header: 'Disponible',
      cell: ({ row }) => (row.original.disponible ? 'Sí' : 'No'),
    },
    {
      id: 'acciones',
      header: () => <span className="block text-right">Acciones</span>,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button variante="secundario" pequeno onClick={() => { setError(null); setModal({ producto: row.original }) }}>
            Editar
          </Button>
          <Button variante="secundario" pequeno onClick={() => { setError(null); setStockDe(row.original) }}>
            Stock
          </Button>
          <Button variante="peligro" pequeno onClick={() => { setError(null); setAEliminar(row.original) }}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ]

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Productos</h1>
        <Button disabled={!categorias.data?.length} onClick={() => { setError(null); setModal({ producto: null }) }}>
          Nuevo producto
        </Button>
      </div>
      {categorias.data?.length === 0 && (
        <p className="mb-3 text-sm text-amber-700">Primero creá al menos una categoría para poder cargar productos.</p>
      )}
      {aviso && <p role="status" className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{aviso}</p>}
      <Card>
        {productos.isPending ? (
          <div className="p-4"><Skeleton filas={4} /></div>
        ) : productos.isError ? (
          <div className="p-4"><EstadoError mensaje={handleApiError(productos.error)} onReintentar={() => void productos.refetch()} /></div>
        ) : (
          <DataTable data={productos.data.items} columns={columnas} vacio="Todavía no hay productos." placeholderBusqueda="Buscar producto..." />
        )}
      </Card>

      {modal && categorias.data && (
        <ProductoModal producto={modal.producto} categorias={categorias.data} error={error} guardando={guardar.isPending} onGuardar={(d) => void alGuardar(d)} onCancelar={() => setModal(null)} />
      )}
      {stockDe && (
        <StockModal producto={stockDe} error={error} guardando={stock.isPending} onGuardar={(d) => void alActualizarStock(d)} onCancelar={() => setStockDe(null)} />
      )}
      {aEliminar && (
        <ConfirmarModal
          titulo="Eliminar producto"
          mensaje={`¿Dar de baja "${aEliminar.nombre}"? Deja de mostrarse en el catálogo.`}
          textoConfirmar="Eliminar"
          error={error}
          procesando={eliminar.isPending}
          onConfirmar={() => void alEliminar()}
          onCancelar={() => setAEliminar(null)}
        />
      )}
    </section>
  )
}

export default AdminProductosPage
