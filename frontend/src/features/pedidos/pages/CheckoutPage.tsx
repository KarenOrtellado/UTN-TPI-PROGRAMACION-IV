import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import { ErrorCampo, ErrorServidor, etiqueta } from '@/shared/components/FormUi'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import Input from '@/shared/ui/Input'
import { dinero } from '@/shared/utils/formato'
import { useCartStore } from '@/store/cartStore'
import { useCrearPedido } from '../hooks/usePedidos'
import type { FormaPago } from '../types/pedido'

function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const vaciar = useCartStore((s) => s.vaciar)
  const crear = useCrearPedido()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { direccion_entrega: '', forma_pago: 'EFECTIVO' as FormaPago, notas: '' },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        const pedido = await crear.mutateAsync({
          items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
          forma_pago: value.forma_pago,
          direccion_entrega: value.direccion_entrega.trim(),
          notas: value.notas.trim() || null,
        })
        vaciar()
        navigate('/mis-pedidos', { state: { creado: pedido.id } })
      } catch (e) {
        setError(handleApiError(e)) // ej. "Stock insuficiente de ..."
      }
    },
  })

  if (items.length === 0 && !crear.isSuccess) return <Navigate to="/carrito" replace />

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">Confirmar pedido</h1>
      <Card className="mb-4 p-4">
        <h2 className="mb-2 font-semibold">Resumen</h2>
        <ul className="divide-y divide-slate-100 text-sm">
          {items.map((i) => (
            <li key={i.producto_id} className="flex justify-between py-1.5">
              <span>
                {i.cantidad} × {i.nombre}
              </span>
              <span>{dinero(i.precio_unitario * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-right text-lg font-bold">Total: {dinero(total)}</p>
      </Card>

      <Card className="p-4">
        <form
          noValidate
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <ErrorServidor mensaje={error} />
          <form.Field
            name="direccion_entrega"
            validators={{
              onChange: ({ value }) => {
                const n = value.trim().length
                return n < 5 || n > 200 ? 'La dirección debe tener entre 5 y 200 caracteres' : undefined
              },
            }}
          >
            {(field) => (
              <label className={etiqueta}>
                Dirección de entrega
                <Input name="direccion_entrega" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
                <ErrorCampo errores={field.state.meta.errors} />
              </label>
            )}
          </form.Field>

          <form.Field name="forma_pago">
            {(field) => (
              <label className={etiqueta}>
                Forma de pago
                <select
                  name="forma_pago"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value as FormaPago)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="TRANSFERENCIA">Transferencia</option>
                </select>
              </label>
            )}
          </form.Field>

          <form.Field name="notas">
            {(field) => (
              <label className={etiqueta}>
                Notas (opcional)
                <textarea
                  name="notas"
                  rows={2}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </label>
            )}
          </form.Field>

          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(enviando) => (
              <Button type="submit" disabled={enviando}>
                {enviando ? 'Enviando pedido...' : 'Realizar pedido'}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </Card>
    </section>
  )
}

export default CheckoutPage
