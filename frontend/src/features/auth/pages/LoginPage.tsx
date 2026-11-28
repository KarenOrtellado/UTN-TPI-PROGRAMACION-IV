import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import { ErrorCampo, ErrorServidor, etiqueta } from '@/shared/components/FormUi'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import Input from '@/shared/ui/Input'
import { useAuthStore } from '@/store/authStore'

interface EstadoNavegacion {
  from?: string
  mensaje?: string
}

function LoginPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const location = useLocation()
  const estado = (location.state ?? {}) as EstadoNavegacion
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { username: '', password: '' },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        const u = await login(value.username.trim(), value.password)
        navigate(estado.from ?? (u.role === 'admin' ? '/admin/resumen' : '/'), { replace: true })
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  if (usuario) return <Navigate to={estado.from ?? '/'} replace />

  return (
    <Card className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-lg font-semibold">Iniciar sesión</h1>
      {estado.mensaje && (
        <p role="status" className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {estado.mensaje}
        </p>
      )}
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
        <form.Field name="username" validators={{ onChange: ({ value }) => (value.trim() === '' ? 'El usuario es obligatorio' : undefined) }}>
          {(field) => (
            <label className={etiqueta}>
              Usuario
              <Input
                name="username"
                autoComplete="username"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>
        <form.Field name="password" validators={{ onChange: ({ value }) => (value === '' ? 'La contraseña es obligatoria' : undefined) }}>
          {(field) => (
            <label className={etiqueta}>
              Contraseña
              <Input
                type="password"
                name="password"
                autoComplete="current-password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>
        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(enviando) => (
            <Button type="submit" disabled={enviando} className="mt-1">
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </Button>
          )}
        </form.Subscribe>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        ¿No tenés cuenta?{' '}
        <Link to="/register" className="font-medium text-orange-600 hover:underline">
          Registrate
        </Link>
      </p>
    </Card>
  )
}

export default LoginPage
