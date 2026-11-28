import { Link } from 'react-router-dom'
import EstadoVacio from '@/shared/components/EstadoVacio'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { dinero } from '@/shared/utils/formato'
import { useCartStore } from '@/store/cartStore'

function CarritoPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const cambiarCantidad = useCartStore((s) => s.cambiarCantidad)
  const quitar = useCartStore((s) => s.quitar)
  const vaciar = useCartStore((s) => s.vaciar)

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Carrito</h1>
      {items.length === 0 ? (
        <Card>
          <EstadoVacio mensaje="Tu carrito está vacío." />
          <p className="pb-6 text-center">
            <Link to="/" className="text-sm font-medium text-orange-600 hover:underline">
              Ir al catálogo
            </Link>
          </p>
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Producto</th>
                <th className="px-4 py-2">Precio</th>
                <th className="px-4 py-2">Cantidad</th>
                <th className="px-4 py-2">Subtotal</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((i) => (
                <tr key={i.producto_id}>
                  <td className="px-4 py-3 font-medium">{i.nombre}</td>
                  <td className="px-4 py-3">{dinero(i.precio_unitario)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button variante="secundario" pequeno aria-label={`Quitar una unidad de ${i.nombre}`} onClick={() => cambiarCantidad(i.producto_id, i.cantidad - 1)}>
                        −
                      </Button>
                      <span data-testid={`cantidad-${i.producto_id}`} className="w-6 text-center">{i.cantidad}</span>
                      <Button
                        variante="secundario"
                        pequeno
                        aria-label={`Agregar una unidad de ${i.nombre}`}
                        disabled={i.cantidad >= i.stock}
                        onClick={() => cambiarCantidad(i.producto_id, i.cantidad + 1)}
                      >
                        +
                      </Button>
                    </div>
                  </td>
                  <td className="px-4 py-3">{dinero(i.precio_unitario * i.cantidad)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button variante="peligro" pequeno onClick={() => quitar(i.producto_id)}>
                      Quitar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4">
            <Button variante="secundario" onClick={vaciar}>
              Vaciar carrito
            </Button>
            <div className="flex items-center gap-4">
              <p className="text-lg font-bold">
                Total: <span data-testid="carrito-total">{dinero(total)}</span>
              </p>
              <Link to="/checkout" className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">
                Confirmar pedido
              </Link>
            </div>
          </div>
        </Card>
      )}
    </section>
  )
}

export default CarritoPage
