export type Category = 'auto' | 'real_estate' | 'electronics'

export interface AutoItemParams {
  brand?: string
  model?: string
  yearOfManufacture?: number
  transmission?: 'automatic' | 'manual'
  mileage?: number
  enginePower?: number
}

export interface RealEstateItemParams {
  type?: 'flat' | 'house' | 'room'
  address?: string
  area?: number
  floor?: number
}

export interface ElectronicsItemParams {
  type?: 'phone' | 'laptop' | 'misc'
  brand?: string
  model?: string
  condition?: 'new' | 'used'
  color?: string
}

export type ItemParams = AutoItemParams | RealEstateItemParams | ElectronicsItemParams

export interface Item {
  id: string
  category: Category
  title: string
  description?: string
  price: number
  createdAt: string
  params: ItemParams
  needsRevision: boolean
}

export interface ItemListEntry {
  id: string
  category: Category
  title: string
  price: number
  needsRevision: boolean
}

export interface ItemsGetOut {
  items: ItemListEntry[]
  total: number
}

export interface ItemUpdateIn {
  category: Category
  title: string
  description?: string
  price: number
  params: ItemParams
}

export interface GetItemsParams {
  q?: string
  limit?: number
  skip?: number
  needsRevision?: boolean
  categories?: Category[]
  sortColumn?: 'title' | 'createdAt'
  sortDirection?: 'asc' | 'desc'
}

export const CATEGORY_LABELS: Record<Category, string> = {
  auto: 'Транспорт',
  real_estate: 'Недвижимость',
  electronics: 'Электроника',
}
