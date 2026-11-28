import { handleApiError } from '@/shared/api/handleApiError'
import EstadoError from '@/shared/components/EstadoError'
import Skeleton from '@/shared/components/Skeleton'
import Card from '@/shared/ui/Card'
import { dinero } from '@/shared/utils/formato'
import { useResumenPedidos } from '../hooks/usePedidos'

function Tarjeta({ titulo, valor, id }: { titulo: string; valor: string | number; id: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-slate-500">{titulo}</p>
      <p data-testid={id} className="mt-1 text-3xl font-bold text-slate-800">
        {valor}
      </p>
    </Card>
  )
}

function AdminResumenPage() {
  const resumen = useResumenPedidos()
  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Resumen del negocio</h1>
      {resumen.isPending ? (
        <Skeleton filas={2} />
      ) : resumen.isError ? (
        <EstadoError mensaje={handleApiError(resumen.error)} onReintentar={() => void resumen.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <Tarjeta id="res-pendientes" titulo="Pendientes" valor={resumen.data.pendientes} />
          <Tarjeta id="res-en-preparacion" titulo="En preparación" valor={resumen.data.en_preparacion} />
          <Tarjeta id="res-entregados" titulo="Entregados" valor={resumen.data.entregados} />
          <Tarjeta id="res-cancelados" titulo="Cancelados" valor={resumen.data.cancelados} />
          <Tarjeta id="res-hoy" titulo="Pedidos de hoy" valor={resumen.data.pedidos_hoy} />
          <Tarjeta id="res-ingresos" titulo="Ingresos (entregados)" valor={dinero(resumen.data.ingresos_entregados)} />
        </div>
      )}
    </section>
  )
}

export default AdminResumenPage
