import { useForm } from '@tanstack/react-form'
import type { Categoria } from '@/features/categorias/types/categoria'
import { BotonesModal, ErrorCampo, ErrorServidor, etiqueta } from '@/shared/components/FormUi'
import Input, { estiloCampo } from '@/shared/ui/Input'
import Modal from '@/shared/ui/Modal'
import type { Producto, ProductoFormData } from '../types/producto'

interface Props {
  producto: Producto | null // null = alta
  categorias: Categoria[]
  error: string | null
  guardando: boolean
  onGuardar: (datos: ProductoFormData) => void
  onCancelar: () => void
}

function ProductoModal({ producto, categorias, error, guardando, onGuardar, onCancelar }: Props) {
  const edicion = producto !== null
  const form = useForm({
    defaultValues: {
      nombre: producto?.nombre ?? '',
      descripcion: producto?.descripcion ?? '',
      precio_base: producto?.precio_base ?? 0,
      imagen_url: producto?.imagen_url ?? '',
      stock: producto?.stock ?? 0,
      disponible: producto?.disponible ?? true,
      categoria_id: producto?.categoria_id ?? categorias[0]?.id ?? 0,
    } as ProductoFormData,
    onSubmit: ({ value }) => onGuardar({ ...value, nombre: value.nombre.trim() }),
  })

  return (
    <Modal titulo={edicion ? 'Editar producto' : 'Nuevo producto'}>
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

        <form.Field name="nombre" validators={{ onChange: ({ value }) => (value.trim().length < 2 ? 'El nombre debe tener al menos 2 caracteres' : undefined) }}>
          {(field) => (
            <label className={etiqueta}>
              Nombre
              <Input name="nombre" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <form.Field name="categoria_id" validators={{ onChange: ({ value }) => (value > 0 ? undefined : 'Elegí una categoría') }}>
          {(field) => (
            <label className={etiqueta}>
              Categoría
              <select
                name="categoria_id"
                value={field.state.value}
                onChange={(e) => field.handleChange(Number(e.target.value))}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <div className="grid grid-cols-2 gap-3">
          <form.Field name="precio_base" validators={{ onChange: ({ value }) => (Number.isNaN(value) || value < 0 ? 'El precio debe ser 0 o mayor' : undefined) }}>
            {(field) => (
              <label className={etiqueta}>
                Precio base
                <Input type="number" min={0} step="0.01" name="precio_base" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.valueAsNumber)} />
                <ErrorCampo errores={field.state.meta.errors} />
              </label>
            )}
          </form.Field>
          <form.Field name="stock" validators={{ onChange: ({ value }) => (!Number.isInteger(value) || value < 0 ? 'El stock debe ser un entero 0 o mayor' : undefined) }}>
            {(field) => (
              <label className={etiqueta}>
                Stock
                <Input type="number" min={0} step={1} name="stock" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.valueAsNumber)} />
                <ErrorCampo errores={field.state.meta.errors} />
              </label>
            )}
          </form.Field>
        </div>

        <form.Field name="imagen_url">
          {(field) => (
            <label className={etiqueta}>
              URL de la imagen (opcional)
              <Input name="imagen_url" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} />
            </label>
          )}
        </form.Field>

        <form.Field name="descripcion">
          {(field) => (
            <label className={etiqueta}>
              Descripción (opcional)
              <textarea name="descripcion" rows={2} value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className={estiloCampo} />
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

        <BotonesModal guardando={guardando} textoGuardar={edicion ? 'Guardar cambios' : 'Crear producto'} onCancelar={onCancelar} />
      </form>
    </Modal>
  )
}

export default ProductoModal
