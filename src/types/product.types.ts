export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  comparePrice: number | null
  images: string[]
  category: string | null
  stock: number | null
  isDropshipping: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  search?: string
  category?: string
  page?: number
  limit?: number
  sort?: 'price_asc' | 'price_desc' | 'name_asc' | 'newest'
}

export interface PaginatedProducts {
  data: Product[]
  total: number
  page: number
  lastPage: number
}
