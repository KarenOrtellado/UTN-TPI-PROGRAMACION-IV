import { useState } from 'react'
import { handleApiError } from '@/shared/api/handleApiError'
import EstadoError from '@/shared/components/EstadoError'
import EstadoVacio from '@/shared/components/EstadoVacio'
import Paginacion from '@/shared/components/Paginacion'
import Skeleton from '@/shared/components/Skeleton'
import BadgeEstado from '@/shared/ui/BadgeEstado'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { ConfirmarModal } from '@/shared/ui/Modal'
import { dinero, fechaHora } from '@/shared/utils/formato'
import PedidoDetalle from '../components/PedidoDetalle'
import { useCambiarEstadoPedido, usePedidos } from '../hooks/usePedidos'
import { ESTADOS, TRANSICIONES, type EstadoPedido } from '../types/pedido'

const LIMIT = 10
const TEXTO: Record<EstadoPedido, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}

function AdminPedidosPage() {
  const [pagina, setPagina] = useState(0)
  const [estado, setEstado] = useState<EstadoPedido | undefined>(undefined)
  const [abierto, setAbierto] = useState<number | null>(null)
  const [aCancelar, setACancelar] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const pedidos = usePedidos({ skip: pagina * LIMIT, limit: LIMIT, estado })
  const cambiar = useCambiarEstadoPedido()

  async function mover(id: number, nuevo: EstadoPedido) {
    setError(null)
    try {
      await cambiar.mutateAsync({ id, estado: nuevo })
      setACancelar(null)
    } catch (e) {
      setError(handleApiError(e))
    }
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <select
          aria-label="Filtrar por estado"
          value={estado ?? ''}
          onChange={(e) => {
            setEstado(e.target.value === '' ? undefined : (e.target.value as EstadoPedido))
            setPagina(0)
          }}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {TEXTO[e]}
            </option>
          ))}
        </select>
      </div>
      {error && <EstadoError mensaje={error} />}

      <Card className="mt-3 overflow-x-auto">
        {pedidos.isPending ? (
          <div className="p-4">
            <Skeleton filas={4} />
          </div>
        ) : pedidos.isError ? (
          <div className="p-4">
            <EstadoError mensaje={handleApiError(pedidos.error)} onReintentar={() => void pedidos.refetch()} />
          </div>
        ) : pedidos.data.items.length === 0 ? (
          <EstadoVacio mensaje="No hay pedidos con ese filtro." />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">#</th>
                <th className="px-4 py-2">Fecha</th>
                <th className="px-4 py-2">Cliente</th>
                <th className="px-4 py-2">Total</th>
                <th className="px-4 py-2">Estado</th>
                <th className="px-4 py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pedidos.data.items.map((p) => (
                <tr key={p.id} className="align-top">
                  <td className="px-4 py-3 font-medium">{p.id}</td>
                  <td className="px-4 py-3">{fechaHora(p.created_at)}</td>
                  <td className="px-4 py-3">Usuario {p.usuario_id}</td>
                  <td className="px-4 py-3">{dinero(p.total)}</td>
                  <td className="px-4 py-3">
                    <BadgeEstado estado={p.estado} />
                    {abierto === p.id && <PedidoDetalle pedido={p} />}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button variante="secundario" pequeno onClick={() => setAbierto(abierto === p.id ? null : p.id)}>
                        {abierto === p.id ? 'Ocultar' : 'Detalle'}
                      </Button>
                      {TRANSICIONES[p.estado].map((destino) =>
                        destino === 'CANCELADO' ? (
                          <Button key={destino} variante="peligro" pequeno onClick={() => setACancelar(p.id)}>
                            Cancelar
                          </Button>
                        ) : (
                          <Button key={destino} pequeno disabled={cambiar.isPending} onClick={() => void mover(p.id, destino)}>
                            Pasar a {TEXTO[destino]}
                          </Button>
                        ),
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {pedidos.data && <Paginacion pagina={pagina} limit={LIMIT} total={pedidos.data.total} onCambiar={setPagina} />}

      {aCancelar !== null && (
        <ConfirmarModal
          titulo="Cancelar pedido"
          mensaje={`¿Cancelar el pedido #${aCancelar}? Se restituye el stock de todas sus líneas.`}
          textoConfirmar="Sí, cancelar pedido"
          procesando={cambiar.isPending}
          onConfirmar={() => void mover(aCancelar, 'CANCELADO')}
          onCancelar={() => setACancelar(null)}
        />
      )}
    </section>
  )
}

export default AdminPedidosPage
