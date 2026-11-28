import Button from '@/shared/ui/Button'

interface Props {
  pagina: number // empieza en 0
  limit: number
  total: number
  onCambiar: (pagina: number) => void
}

// Paginacion del lado del servidor: skip = pagina x limit.
function Paginacion({ pagina, limit, total, onCambiar }: Props) {
  const paginas = Math.max(1, Math.ceil(total / limit))
  return (
    <nav aria-label="Paginación" className="mt-4 flex items-center justify-between text-sm text-slate-500">
      <span>
        Página {pagina + 1} de {paginas} · {total} resultado{total === 1 ? '' : 's'}
      </span>
      <div className="flex gap-2">
        <Button variante="secundario" pequeno disabled={pagina === 0} onClick={() => onCambiar(pagina - 1)}>
          Anterior
        </Button>
        <Button variante="secundario" pequeno disabled={pagina + 1 >= paginas} onClick={() => onCambiar(pagina + 1)}>
          Siguiente
        </Button>
      </div>
    </nav>
  )
}

export default Paginacion
