import { addItem, basketCount } from '@/basket'
import type { BasketProduct } from '@/types/Basket'

export interface AddToBasketResult {
  sku: string
  quantity: number
  /** Items in the basket after adding. */
  basket_count: number
}

/** Demo only: there's no basket service, so this adds to the local basket after a simulated round trip. */
export async function addToBasket(product: BasketProduct, quantity = 1): Promise<AddToBasketResult> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  addItem(product, quantity)
  return { sku: product.sku, quantity, basket_count: basketCount() }
}
