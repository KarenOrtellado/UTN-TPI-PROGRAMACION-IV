// Estado de carga: bloques grises animados.
function Skeleton({ filas = 4, className = '' }: { filas?: number; className?: string }) {
  return (
    <div role="status" aria-label="Cargando" className={`animate-pulse space-y-3 ${className}`}>
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="h-10 rounded-md bg-slate-200" />
      ))}
    </div>
  )
}

export function SkeletonTarjetas({ cantidad = 8 }: { cantidad?: number }) {
  return (
    <div role="status" aria-label="Cargando" className="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="h-48 rounded-lg bg-slate-200" />
      ))}
    </div>
  )
}

export default Skeleton
