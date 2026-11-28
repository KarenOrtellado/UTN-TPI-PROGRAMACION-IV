import { api } from '@/shared/api/axiosInstance'
import type { FiltrosProductos, Producto, ProductoFormData, ProductosPaginados, StockFormData } from '../types/producto'

export async function listarProductos(filtros: FiltrosProductos): Promise<ProductosPaginados> {
  const { data } = await api.get<ProductosPaginados>('/productos', {
    params: {
      skip: filtros.skip,
      limit: filtros.limit,
      search: filtros.search || undefined,
      categoria_id: filtros.categoria_id,
    },
  })
  return data
}

// El formulario trabaja con strings; la API espera null en los opcionales vacios
function aPayload(datos: ProductoFormData) {
  return {
    ...datos,
    descripcion: datos.descripcion.trim() || null,
    imagen_url: datos.imagen_url.trim() || null,
  }
}

export async function crearProducto(datos: ProductoFormData): Promise<Producto> {
  const { data } = await api.post<Producto>('/productos', aPayload(datos))
  return data
}

export async function actualizarProducto(id: number, datos: ProductoFormData): Promise<Producto> {
  const { data } = await api.put<Producto>(`/productos/${id}`, aPayload(datos))
  return data
}

export async function actualizarStock(id: number, datos: StockFormData): Promise<Producto> {
  const { data } = await api.patch<Producto>(`/productos/${id}/stock`, datos)
  return data
}

export async function eliminarProducto(id: number): Promise<void> {
  await api.delete(`/productos/${id}`)
}
