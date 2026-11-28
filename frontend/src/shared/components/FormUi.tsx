import Button from '@/shared/ui/Button'

export function ErrorCampo({ errores }: { errores: unknown[] }) {
  const texto = errores
    .map((e) => (typeof e === 'string' ? e : (e as { message?: string } | undefined)?.message))
    .filter(Boolean)
    .join(', ')
  if (!texto) return null
  return (
    <span role="alert" className="text-xs text-red-600">
      {texto}
    </span>
  )
}

export function ErrorServidor({ mensaje }: { mensaje: string | null }) {
  if (!mensaje) return null
  return (
    <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {mensaje}
    </p>
  )
}

export function BotonesModal({ guardando, textoGuardar, onCancelar }: { guardando: boolean; textoGuardar: string; onCancelar: () => void }) {
  return (
    <div className="mt-2 flex justify-end gap-2">
      <Button variante="secundario" onClick={onCancelar}>
        Cancelar
      </Button>
      <Button type="submit" disabled={guardando}>
        {guardando ? 'Guardando...' : textoGuardar}
      </Button>
    </div>
  )
}

export const etiqueta = 'flex flex-col gap-1 text-sm text-slate-600'
