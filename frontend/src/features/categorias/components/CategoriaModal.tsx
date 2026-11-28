import { useForm } from '@tanstack/react-form'
import { BotonesModal, ErrorCampo, ErrorServidor, etiqueta } from '@/shared/components/FormUi'
import Input, { estiloCampo } from '@/shared/ui/Input'
import Modal from '@/shared/ui/Modal'
import type { Categoria, CategoriaFormData } from '../types/categoria'

interface Props {
  categoria: Categoria | null // null = alta
  error: string | null
  guardando: boolean
  onGuardar: (datos: CategoriaFormData) => void
  onCancelar: () => void
}

function CategoriaModal({ categoria, error, guardando, onGuardar, onCancelar }: Props) {
  const edicion = categoria !== null
  const form = useForm({
    defaultValues: { nombre: categoria?.nombre ?? '', descripcion: categoria?.descripcion ?? '' } as CategoriaFormData,
    onSubmit: ({ value }) => onGuardar({ nombre: value.nombre.trim(), descripcion: value.descripcion.trim() }),
  })

  return (
    <Modal titulo={edicion ? 'Editar categoría' : 'Nueva categoría'}>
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
          name="nombre"
          validators={{
            onChange: ({ value }) => {
              const n = value.trim().length
              return n < 2 || n > 100 ? 'El nombre debe tener entre 2 y 100 caracteres' : undefined
            },
          }}
        >
          {(field) => (
            <label className={etiqueta}>
              Nombre
              <Input name="nombre" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>
        <form.Field name="descripcion">
          {(field) => (
            <label className={etiqueta}>
              Descripción (opcional)
              <textarea name="descripcion" rows={3} value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className={estiloCampo} />
            </label>
          )}
        </form.Field>
        <BotonesModal guardando={guardando} textoGuardar={edicion ? 'Guardar cambios' : 'Crear categoría'} onCancelar={onCancelar} />
      </form>
    </Modal>
  )
}

export default CategoriaModal
