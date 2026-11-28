import type { InputHTMLAttributes } from 'react'

export const estiloCampo =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-orange-500 focus:outline-none'

function Input({ className = '', ...resto }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${estiloCampo} ${className}`} {...resto} />
}

export default Input
