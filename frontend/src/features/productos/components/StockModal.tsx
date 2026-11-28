import { useForm } from '@tanstack/react-form'
import { BotonesModal, ErrorCampo, ErrorServidor, etiqueta } from '@/shared/components/FormUi'
import Input from '@/shared/ui/Input'
import Modal from '@/shared/ui/Modal'
import type { Producto, StockFormData } from '../types/producto'

interface Props {
  producto: Producto
  error: string | null
  guardando: boolean
  onGuardar: (datos: StockFormData) => void
  onCancelar: () => void
}

// Cambio rapido de stock y disponibilidad (PATCH /productos/{id}/stock)
function StockModal({ producto, error, guardando, onGuardar, onCancelar }: Props) {
  const form = useForm({
    defaultValues: { stock: producto.stock, disponible: producto.disponible } as StockFormData,
    onSubmit: ({ value }) => onGuardar(value),
  })
  return (
    <Modal titulo={`Stock de ${producto.nombre}`}>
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
        <form.Field name="stock" validators={{ onChange: ({ value }) => (!Number.isInteger(value) || value < 0 ? 'El stock debe ser un entero 0 o mayor' : undefined) }}>
          {(field) => (
            <label className={etiqueta}>
              Stock
              <Input type="number" min={0} step={1} name="stock" value={field.state.value} onChange={(e) => field.handleChange(e.target.valueAsNumber)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>
        <form.Field name="disponible">
          {(field) => (
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" name="disponible" checked={field.state.value} onChange={(e) => field.handleChange(e.target.checked)} />
              Disponible para la venta
            </label>
          )}
        </form.Field>
        <BotonesModal guardando={guardando} textoGuardar="Guardar stock" onCancelar={onCancelar} />
      </form>
    </Modal>
  )
}

export default StockModal
