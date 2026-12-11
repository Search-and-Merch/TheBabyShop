import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { LockClosedIcon, MinusIcon, PlusIcon } from '@heroicons/react/20/solid'
import ReviewStars from '@/components/ReviewStars'
import { placeOrder } from '@/api/checkout'
import { clearBasket, removeItem, setQuantity, useBasket } from '@/basket'
import { track } from '@/tracking'
import type { BasketItem, Order } from '@/types/Basket'

/** One purchase event for the whole order. Amounts are line totals in pence; unpriced items can't be sent. */
function trackPurchase(order: Order) {
  const items = order.items.flatMap(({ product, quantity }) =>
    product.price !== null && product.price > 0
      ? [{ sku: product.sku, quantity, amount: Math.round(product.price * 100) * quantity }]
      : []
  )
  if (items.length === 0) return
  track('purchase', { transaction_id: order.transactionId, currency: 'GBP', items })
}

function BasketRow({ item }: { item: BasketItem }) {
  const { product, quantity } = item
  const { name, imageUrl, price, rating, slug } = product
  const productPath = `/product/${encodeURIComponent(slug)}`

  return (
    <li className="flex gap-4 py-6 border-b border-gray-200">
      <Link
        to={productPath}
        className="bg-blue-100 rounded-md overflow-hidden flex items-center justify-center w-24 h-24 shrink-0"
      >
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl">🧸</span>
        )}
      </Link>

      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-1 min-w-0">
          <Link to={productPath} className="font-semibold text-gray-800 leading-snug hover:text-cyan-700">
            {name}
          </Link>
          <p className="text-xs text-gray-400 font-mono mt-1 truncate">{product.sku}</p>
          {rating !== null && <ReviewStars rating={rating} size="sm" className="mt-1.5" />}
          {price !== null && <p className="mt-1.5 text-sm text-gray-600">£{price.toFixed(2)} each</p>}
        </div>

        <div className="flex items-center gap-6 sm:flex-col sm:items-end sm:gap-3">
          <div className="inline-flex items-center rounded-full border border-gray-300">
            <button
              type="button"
              onClick={() => setQuantity(product.sku, quantity - 1)}
              aria-label={`Decrease quantity of ${name}`}
              className="cursor-pointer p-2 text-gray-600 hover:text-cyan-700"
            >
              <MinusIcon className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(product.sku, quantity + 1)}
              aria-label={`Increase quantity of ${name}`}
              className="cursor-pointer p-2 text-gray-600 hover:text-cyan-700"
            >
              <PlusIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          {price !== null && <span className="font-bold">£{(price * quantity).toFixed(2)}</span>}
          <button
            type="button"
            onClick={() => removeItem(product.sku)}
            className="cursor-pointer text-sm text-gray-500 underline hover:text-red-700"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}

export default function BasketPage() {
  const { items, count, subtotal } = useBasket()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'idle' | 'paying' | 'error'>('idle')

  const handlePay = async () => {
    setStatus('paying')
    try {
      const order = await placeOrder(items)
      trackPurchase(order)
      // Leave before clearing, so the empty basket never shows
      navigate('/order-confirmation', { state: { order } })
      clearBasket()
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800">Your basket</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">🧸</p>
          <p className="text-base mb-4">Your basket is empty.</p>
          <Link to="/all-products" className="text-sm font-semibold underline text-cyan-600 hover:text-cyan-700">
            Continue shopping →
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_20rem] items-start">
          <ul className="border-t border-gray-200">
            {items.map((item) => (
              <BasketRow key={item.product.sku} item={item} />
            ))}
          </ul>

          <aside className="lg:sticky lg:top-28 rounded-lg border border-gray-300 p-6">
            <h2 className="text-lg font-bold text-gray-800">Order summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Items</dt>
                <dd>{count}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Subtotal</dt>
                <dd>£{subtotal.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Delivery</dt>
                <dd>Free</dd>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold">
                <dt className="text-gray-800">Total</dt>
                <dd className="text-cyan-800">£{subtotal.toFixed(2)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={handlePay}
              disabled={status === 'paying'}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 cursor-pointer rounded-full bg-cyan-700 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              <LockClosedIcon className="w-4 h-4" aria-hidden="true" />
              {status === 'paying' ? 'Processing…' : 'Pay Now'}
            </button>
            {status === 'error' && (
              <p role="alert" className="mt-2 text-sm text-red-700">Payment didn't go through. Please try again.</p>
            )}
            <Link
              to="/all-products"
              className="mt-4 block text-center text-sm font-semibold underline text-cyan-600 hover:text-cyan-700"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </section>
  )
}
