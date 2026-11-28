import { Link } from 'react-router-dom'
import Card from '@/shared/ui/Card'

function UnauthorizedPage() {
  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-semibold text-slate-800">Acceso denegado</h1>
      <p className="mt-2 text-sm text-slate-500">No tenés permiso para ver esta pantalla.</p>
      <Link to="/" className="mt-4 inline-block text-sm font-medium text-orange-600 hover:underline">
        Volver al inicio
      </Link>
    </Card>
  )
}

export default UnauthorizedPage
