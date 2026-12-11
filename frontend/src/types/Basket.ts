/** A snapshot of a product's display fields, taken when it's added to the basket. */
export interface BasketProduct {
  id: string
  sku: string
  slug: string
  name: string
  imageUrl?: string
  price: number | null
  rating: number | null
}

export interface BasketItem {
  product: BasketProduct
  quantity: number
}

export interface Order {
  transactionId: string
  items: BasketItem[]
  /** In pounds. */
  total: number
  /** ISO 8601. */
  placedAt: string
}
