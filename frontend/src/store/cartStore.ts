import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ItemCarrito {
  producto_id: number
  nombre: string
  precio_unitario: number
  cantidad: number
  stock: number // tope para la cantidad (informativo; el backend valida igual)
}

interface CartState {
  items: ItemCarrito[]
  agregar: (item: Omit<ItemCarrito, 'cantidad'>, cantidad?: number) => void
  quitar: (productoId: number) => void
  cambiarCantidad: (productoId: number, cantidad: number) => void
  vaciar: () => void
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      agregar: (item, cantidad = 1) =>
        set((estado) => {
          const existente = estado.items.find((i) => i.producto_id === item.producto_id)
          if (existente) {
            return {
              items: estado.items.map((i) =>
                i.producto_id === item.producto_id
                  ? { ...i, stock: item.stock, cantidad: Math.min(i.cantidad + cantidad, Math.max(item.stock, 1)) }
                  : i,
              ),
            }
          }
          return { items: [...estado.items, { ...item, cantidad: Math.min(cantidad, Math.max(item.stock, 1)) }] }
        }),

      quitar: (productoId) => set((e) => ({ items: e.items.filter((i) => i.producto_id !== productoId) })),

      cambiarCantidad: (productoId, cantidad) =>
        set((e) => ({
          items:
            cantidad < 1
              ? e.items.filter((i) => i.producto_id !== productoId)
              : e.items.map((i) => (i.producto_id === productoId ? { ...i, cantidad: Math.min(cantidad, Math.max(i.stock, 1)) } : i)),
        })),

      vaciar: () => set({ items: [] }),

      total: () => get().items.reduce((suma, i) => suma + i.precio_unitario * i.cantidad, 0),
    }),
    { name: 'cart-storage' },
  ),
)
