import type { EstadoPedido } from '@/features/pedidos/types/pedido'

const estilos: Record<EstadoPedido, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  EN_PREPARACION: 'bg-sky-100 text-sky-800',
  ENTREGADO: 'bg-emerald-100 text-emerald-800',
  CANCELADO: 'bg-red-100 text-red-700',
}

const textos: Record<EstadoPedido, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}

// Colorea los cuatro estados del pedido.
function BadgeEstado({ estado }: { estado: EstadoPedido }) {
  return (
    <span data-estado={estado} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${estilos[estado]}`}>
      {textos[estado]}
    </span>
  )
}

export default BadgeEstado
