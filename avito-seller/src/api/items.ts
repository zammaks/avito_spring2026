import axios from 'axios'
import type { GetItemsParams, Item, ItemsGetOut, ItemUpdateIn } from '../types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// =======================
// GET ITEMS (список)
// =======================
// export const getItems = async (
//   params: GetItemsParams,
//   signal?: AbortSignal
// ): Promise<ItemsGetOut> => {
//   const query: Record<string, string> = {}
//   if (params.q) query.q = params.q
//   if (params.limit !== undefined) query.limit = String(params.limit)
//   if (params.skip !== undefined) query.skip = String(params.skip)
//   if (params.needsRevision) query.needsRevision = 'true'
//   if (params.categories?.length) query.categories = params.categories.join(',')
//   if (params.sortColumn) query.sortColumn = params.sortColumn
//   if (params.sortDirection) query.sortDirection = params.sortDirection

//   const res = await apiClient.get<ItemsGetOut>('/items', { params: query, signal })
//   console.log('RES.DATA:', res.data)

//   // Преобразуем id в строку для всех элементов
//   const itemsWithStringId = res.data.items.map((item) => ({
//     ...item,
//     id: String(item.id),
//   }))

//   return {
//     ...res.data,
//     items: itemsWithStringId,
//   }
// }
export const getItems = async (
  params: GetItemsParams,
  signal?: AbortSignal
): Promise<ItemsGetOut> => {
  const query: Record<string, string> = {}
  if (params.q) query.q = params.q
  if (params.limit !== undefined) query.limit = String(params.limit)
  if (params.skip !== undefined) query.skip = String(params.skip)
  if (params.needsRevision) query.needsRevision = 'true'
  if (params.categories?.length) query.categories = params.categories.join(',')
  if (params.sortColumn) query.sortColumn = params.sortColumn
  if (params.sortDirection) query.sortDirection = params.sortDirection

  const res = await apiClient.get<{ items: Item[]; total: number }>('/items', { params: query, signal })

  // Берем все поля, но для ItemListEntry нужно только нужное, включая id
  const itemsWithId = res.data.items.map((item) => ({
    id: String(item.id), // <-- обязательно
    category: item.category,
    title: item.title,
    price: item.price,
    needsRevision: item.needsRevision ?? false,
  }))

  return { items: itemsWithId, total: res.data.total }
}

// =======================
// GET ITEM (детальная)
// =======================
export const getItem = async (id: string, signal?: AbortSignal): Promise<Item> => {
  const res = await apiClient.get<Item>(`/items/${id}`, { signal })
  // Приводим id к строке на случай, если бэкенд возвращает число
  return { ...res.data, id: String(res.data.id) }
}

// =======================
// UPDATE ITEM
// =======================
export const updateItem = async (id: string, data: ItemUpdateIn): Promise<Item> => {
  const res = await apiClient.put<Item>(`/items/${id}`, data)
  return { ...res.data, id: String(res.data.id) }
}