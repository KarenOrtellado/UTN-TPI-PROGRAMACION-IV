import { dinero } from '@/shared/utils/formato'
import type { Pedido } from '../types/pedido'

// Detalle de un pedido: lineas con la copia del nombre y precio al momento de comprar.
function PedidoDetalle({ pedido }: { pedido: Pedido }) {
  return (
    <div className="mt-3 rounded-md bg-slate-50 p-3 text-sm">
      <table className="w-full text-left">
        <thead className="text-xs uppercase text-slate-500">
          <tr>
            <th className="py-1">Producto</th>
            <th className="py-1">Cant.</th>
            <th className="py-1">Precio</th>
            <th className="py-1 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {pedido.items.map((i) => (
            <tr key={i.producto_id}>
              <td className="py-1">{i.nombre_producto}</td>
              <td className="py-1">{i.cantidad}</td>
              <td className="py-1">{dinero(i.precio_unitario)}</td>
              <td className="py-1 text-right">{dinero(i.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-slate-600">
        <dt className="font-medium">Dirección:</dt>
        <dd>{pedido.direccion_entrega}</dd>
        <dt className="font-medium">Pago:</dt>
        <dd>{pedido.forma_pago === 'EFECTIVO' ? 'Efectivo' : 'Transferencia'}</dd>
        {pedido.notas && (
          <>
            <dt className="font-medium">Notas:</dt>
            <dd>{pedido.notas}</dd>
          </>
        )}
      </dl>
    </div>
  )
}

export default PedidoDetalle
