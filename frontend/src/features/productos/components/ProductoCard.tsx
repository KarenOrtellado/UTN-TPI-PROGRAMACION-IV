import { useState } from 'react'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { dinero } from '@/shared/utils/formato'
import { useCartStore } from '@/store/cartStore'
import type { Producto } from '../types/producto'

function ProductoCard({ producto }: { producto: Producto }) {
  const agregar = useCartStore((s) => s.agregar)
  const enCarrito = useCartStore((s) => s.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0)
  const [agregado, setAgregado] = useState(false)

  const sinStock = producto.stock <= 0
  const noVendible = !producto.disponible || sinStock
  const alTope = enCarrito >= producto.stock

  function alAgregar() {
    agregar({ producto_id: producto.id, nombre: producto.nombre, precio_unitario: producto.precio_base, stock: producto.stock })
    setAgregado(true)
    setTimeout(() => setAgregado(false), 1200)
  }

  return (
    <Card className="flex flex-col overflow-hidden" data-testid="producto-card">
      {producto.imagen_url ? (
        <img src={producto.imagen_url} alt={producto.nombre} className="h-32 w-full object-cover" />
      ) : (
        <div aria-hidden="true" className="flex h-32 items-center justify-center bg-orange-50 text-4xl">
          🍽️
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs font-medium uppercase text-orange-600">{producto.categoria.nombre}</span>
        <h3 className="font-semibold text-slate-800">{producto.nombre}</h3>
        {producto.descripcion && <p className="text-sm text-slate-500">{producto.descripcion}</p>}
        <div className="mt-auto pt-3">
          <p className="text-lg font-bold text-slate-800">{dinero(producto.precio_base)}</p>
          <p className="mb-2 text-xs text-slate-400">
            {!producto.disponible ? 'No disponible' : sinStock ? 'Sin stock' : `Stock: ${producto.stock}`}
          </p>
          <Button className="w-full" disabled={noVendible || alTope} onClick={alAgregar}>
            {agregado ? 'Agregado ✓' : alTope && !noVendible ? 'Máximo en carrito' : 'Agregar al carrito'}
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default ProductoCard
