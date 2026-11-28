export type Rol = 'user' | 'admin'

// Mismos nombres de campo que el schema UserPublic del backend
export interface Usuario {
  id: number
  username: string
  full_name: string
  email: string
  role: Rol
  disabled: boolean
  created_at: string
}

export interface RegisterData {
  username: string
  full_name: string
  email: string
  password: string
}
