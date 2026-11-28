import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import { ErrorCampo, ErrorServidor, etiqueta } from '@/shared/components/FormUi'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import Input from '@/shared/ui/Input'
import { useAuthStore } from '@/store/authStore'
import { useRegistro } from '../hooks/useRegistro'

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function RegisterPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const navigate = useNavigate()
  const registro = useRegistro()
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { username: '', full_name: '', email: '', password: '', confirmar: '' },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await registro.mutateAsync({
          username: value.username.trim(),
          full_name: value.full_name.trim(),
          email: value.email.trim(),
          password: value.password,
        })
        navigate('/login', { state: { mensaje: 'Cuenta creada. Ya podés iniciar sesión.' } })
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  if (usuario) return <Navigate to="/" replace />

  return (
    <Card className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-lg font-semibold">Crear cuenta</h1>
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
          name="username"
          validators={{
            onChange: ({ value }) => {
              const v = value.trim()
              if (v.length < 3 || v.length > 50) return 'El usuario debe tener entre 3 y 50 caracteres'
              if (!/^[A-Za-z0-9_.-]+$/.test(v)) return 'Solo letras, números, punto, guion y guion bajo'
              return undefined
            },
          }}
        >
          {(field) => (
            <label className={etiqueta}>
              Usuario
              <Input name="username" autoComplete="username" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <form.Field name="full_name" validators={{ onChange: ({ value }) => (value.trim().length < 2 ? 'Ingresá tu nombre completo' : undefined) }}>
          {(field) => (
            <label className={etiqueta}>
              Nombre completo
              <Input name="full_name" autoComplete="name" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <form.Field name="email" validators={{ onChange: ({ value }) => (EMAIL_VALIDO.test(value.trim()) ? undefined : 'Ingresá un email válido') }}>
          {(field) => (
            <label className={etiqueta}>
              Email
              <Input type="email" name="email" autoComplete="email" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) =>
              value.length < 8 ? 'La contraseña debe tener al menos 8 caracteres' : value.length > 72 ? 'Máximo 72 caracteres' : undefined,
          }}
        >
          {(field) => (
            <label className={etiqueta}>
              Contraseña
              <Input type="password" name="password" autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <form.Field
          name="confirmar"
          validators={{
            onChangeListenTo: ['password'],
            onChange: ({ value, fieldApi }) => (value !== fieldApi.form.getFieldValue('password') ? 'Las contraseñas no coinciden' : undefined),
          }}
        >
          {(field) => (
            <label className={etiqueta}>
              Repetir contraseña
              <Input type="password" name="confirmar" autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur} onChange={(e) => field.handleChange(e.target.value)} />
              <ErrorCampo errores={field.state.meta.errors} />
            </label>
          )}
        </form.Field>

        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(enviando) => (
            <Button type="submit" disabled={enviando} className="mt-1">
              {enviando ? 'Registrando...' : 'Registrarme'}
            </Button>
          )}
        </form.Subscribe>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        ¿Ya tenés cuenta?{' '}
        <Link to="/login" className="font-medium text-orange-600 hover:underline">
          Iniciá sesión
        </Link>
      </p>
    </Card>
  )
}

export default RegisterPage
