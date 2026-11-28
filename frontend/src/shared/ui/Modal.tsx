import type { ReactNode } from 'react'
import Button from './Button'

interface ModalProps {
  titulo: string
  children: ReactNode
}

// Carcasa de los modales: quien la usa decide cuando montarla (solo si esta abierto).
function Modal({ titulo, children }: ModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 px-4 py-6"
    >
      <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-lg">
        <h3 className="mb-4 text-lg font-semibold text-slate-800">{titulo}</h3>
        {children}
      </div>
    </div>
  )
}

export default Modal

interface ConfirmarProps {
  titulo: string
  mensaje: string
  textoConfirmar: string
  error?: string | null
  procesando?: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

export function ConfirmarModal({ titulo, mensaje, textoConfirmar, error, procesando, onConfirmar, onCancelar }: ConfirmarProps) {
  return (
    <Modal titulo={titulo}>
      <p className="text-sm text-slate-600">{mensaje}</p>
      {error && (
        <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button variante="peligro" disabled={procesando} onClick={onConfirmar}>
          {procesando ? 'Procesando...' : textoConfirmar}
        </Button>
      </div>
    </Modal>
  )
}
