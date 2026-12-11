import type { BasketItem, Order } from '@/types/Basket'

/** Demo only: there's no payment service, so this resolves a placed order after a simulated round trip. */
export async function placeOrder(items: BasketItem[]): Promise<Order> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return {
    transactionId: `TBS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    items,
    total: items.reduce((sum, { product, quantity }) => sum + (product.price ?? 0) * quantity, 0),
    placedAt: new Date().toISOString(),
  }
}
