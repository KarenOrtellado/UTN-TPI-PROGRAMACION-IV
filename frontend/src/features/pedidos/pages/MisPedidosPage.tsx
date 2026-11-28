import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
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
import { useCancelarPedido, usePedidos } from '../hooks/usePedidos'

const LIMIT = 5

function MisPedidosPage() {
  const location = useLocation()
  const creado = (location.state as { creado?: number } | null)?.creado
  const [pagina, setPagina] = useState(0)
  const [abierto, setAbierto] = useState<number | null>(null)
  const [aCancelar, setACancelar] = useState<number | null>(null)
  const [errorCancelar, setErrorCancelar] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const pedidos = usePedidos({ skip: pagina * LIMIT, limit: LIMIT })
  const cancelar = useCancelarPedido()

  async function confirmarCancelacion() {
    if (aCancelar === null) return
    setErrorCancelar(null)
    try {
      await cancelar.mutateAsync(aCancelar)
      setAviso(`Pedido #${aCancelar} cancelado. El stock fue restituido.`)
      setACancelar(null)
    } catch (e) {
      setErrorCancelar(handleApiError(e))
    }
  }

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Mis pedidos</h1>
      {(creado !== undefined || aviso) && (
        <p role="status" className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {aviso ?? `¡Pedido #${creado} realizado con éxito!`}
        </p>
      )}

      {pedidos.isPending ? (
        <Skeleton filas={3} />
      ) : pedidos.isError ? (
        <EstadoError mensaje={handleApiError(pedidos.error)} onReintentar={() => void pedidos.refetch()} />
      ) : pedidos.data.items.length === 0 ? (
        <Card>
          <EstadoVacio mensaje="Todavía no hiciste ningún pedido." />
          <p className="pb-6 text-center">
            <Link to="/" className="text-sm font-medium text-orange-600 hover:underline">
              Ir al catálogo
            </Link>
          </p>
        </Card>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {pedidos.data.items.map((p) => (
              <Card key={p.id} className="p-4" data-testid="pedido-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">Pedido #{p.id}</p>
                    <p className="text-xs text-slate-500">{fechaHora(p.created_at)}</p>
                  </div>
                  <BadgeEstado estado={p.estado} />
                  <p className="font-bold">{dinero(p.total)}</p>
                  <div className="flex gap-2">
                    <Button variante="secundario" pequeno onClick={() => setAbierto(abierto === p.id ? null : p.id)}>
                      {abierto === p.id ? 'Ocultar detalle' : 'Ver detalle'}
                    </Button>
                    {p.estado === 'PENDIENTE' && (
                      <Button variante="peligro" pequeno onClick={() => { setErrorCancelar(null); setACancelar(p.id) }}>
                        Cancelar
                      </Button>
                    )}
                  </div>
                </div>
                {abierto === p.id && <PedidoDetalle pedido={p} />}
              </Card>
            ))}
          </div>
          <Paginacion pagina={pagina} limit={LIMIT} total={pedidos.data.total} onCambiar={setPagina} />
        </>
      )}

      {aCancelar !== null && (
        <ConfirmarModal
          titulo="Cancelar pedido"
          mensaje={`¿Seguro que querés cancelar el pedido #${aCancelar}? Esta acción no se puede deshacer.`}
          textoConfirmar="Sí, cancelar pedido"
          error={errorCancelar}
          procesando={cancelar.isPending}
          onConfirmar={() => void confirmarCancelacion()}
          onCancelar={() => setACancelar(null)}
        />
      )}
    </section>
  )
}

export default MisPedidosPage
