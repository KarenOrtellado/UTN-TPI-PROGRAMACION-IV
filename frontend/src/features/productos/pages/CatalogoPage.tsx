import { useState, type FormEvent } from 'react'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { handleApiError } from '@/shared/api/handleApiError'
import EstadoError from '@/shared/components/EstadoError'
import EstadoVacio from '@/shared/components/EstadoVacio'
import Paginacion from '@/shared/components/Paginacion'
import { SkeletonTarjetas } from '@/shared/components/Skeleton'
import Button from '@/shared/ui/Button'
import Input from '@/shared/ui/Input'
import ProductoCard from '../components/ProductoCard'
import { useProductos } from '../hooks/useProductos'

const LIMIT = 8

function CatalogoPage() {
  const [pagina, setPagina] = useState(0)
  const [texto, setTexto] = useState('')
  const [search, setSearch] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)

  const categorias = useCategorias()
  // Paginado en el servidor: skip = pagina x limit
  const productos = useProductos({ skip: pagina * LIMIT, limit: LIMIT, search, categoria_id: categoriaId })

  function buscar(e: FormEvent) {
    e.preventDefault()
    setSearch(texto.trim())
    setPagina(0)
  }

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Catálogo</h1>

      <form onSubmit={buscar} role="search" className="mb-5 flex flex-wrap gap-2">
        <Input
          type="search"
          aria-label="Buscar productos"
          placeholder="Buscar por nombre..."
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="max-w-xs"
        />
        <select
          aria-label="Filtrar por categoría"
          value={categoriaId ?? ''}
          onChange={(e) => {
            setCategoriaId(e.target.value === '' ? undefined : Number(e.target.value))
            setPagina(0)
          }}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categorias.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <Button type="submit">Buscar</Button>
      </form>

      {productos.isPending ? (
        <SkeletonTarjetas cantidad={LIMIT} />
      ) : productos.isError ? (
        <EstadoError mensaje={handleApiError(productos.error)} onReintentar={() => void productos.refetch()} />
      ) : productos.data.items.length === 0 ? (
        <EstadoVacio mensaje="No encontramos productos con esos filtros." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {productos.data.items.map((p) => (
              <ProductoCard key={p.id} producto={p} />
            ))}
          </div>
          <Paginacion pagina={pagina} limit={LIMIT} total={productos.data.total} onCambiar={setPagina} />
        </>
      )}
    </section>
  )
}

export default CatalogoPage
