import { useSyncExternalStore } from 'react'
import type { BasketItem, BasketProduct } from '@/types/Basket'

// The shopper's basket, kept in localStorage as a JSON array of products and quantities. It's
// strictly necessary storage, so unlike tracking it doesn't wait for cookie consent.

const STORAGE_KEY = 'tbs_basket'

const listeners = new Set<() => void>()
let items: BasketItem[] = readItems()

function isBasketItem(value: unknown): value is BasketItem {
  if (typeof value !== 'object' || value === null) return false
  const { product, quantity } = value as Partial<BasketItem>
  return (
    typeof product === 'object' && product !== null &&
    typeof product.sku === 'string' && typeof product.name === 'string' &&
    Number.isInteger(quantity) && (quantity as number) > 0
  )
}

function readItems(): BasketItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isBasketItem) : []
  } catch {
    return []
  }
}

function write(next: BasketItem[]) {
  items = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private browsing: the basket lasts for this page only.
  }
  listeners.forEach((l) => l())
}

/** Adds a product, or tops up its quantity (and refreshes its data) if it's already in the basket. */
export function addItem(product: BasketProduct, quantity = 1) {
  const existing = items.find((item) => item.product.sku === product.sku)
  write(
    existing
      ? items.map((item) => (item === existing ? { product, quantity: item.quantity + quantity } : item))
      : [...items, { product, quantity }]
  )
}

/** Sets an item's quantity, removing it at zero or below. */
export function setQuantity(sku: string, quantity: number) {
  if (quantity <= 0) return removeItem(sku)
  write(items.map((item) => (item.product.sku === sku ? { ...item, quantity } : item)))
}

export function removeItem(sku: string) {
  write(items.filter((item) => item.product.sku !== sku))
}

export function clearBasket() {
  write([])
}

export function getBasketItems() {
  return items
}

export function basketCount(basket: BasketItem[] = items) {
  return basket.reduce((sum, item) => sum + item.quantity, 0)
}

export function subscribeBasket(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Pick up changes made in other tabs.
window.addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY && e.key !== null) return
  items = readItems()
  listeners.forEach((l) => l())
})

export function useBasket() {
  const basket = useSyncExternalStore(subscribeBasket, getBasketItems)
  return {
    items: basket,
    count: basketCount(basket),
    subtotal: basket.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0),
  }
}
