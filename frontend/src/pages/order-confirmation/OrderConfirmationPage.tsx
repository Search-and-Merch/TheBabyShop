import { Link, useLocation } from 'react-router'
import { CheckCircleIcon } from '@heroicons/react/20/solid'
import type { Order } from '@/types/Basket'

export default function OrderConfirmationPage() {
  // Set by the basket's Pay Now; history state survives a reload
  const order = (useLocation().state as { order?: Order } | null)?.order

  if (!order) {
    return (
      <section className="container mx-auto px-4 py-10">
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">🧸</p>
          <p className="text-base mb-4">No recent order.</p>
          <Link to="/all-products" className="text-sm font-semibold underline text-cyan-600 hover:text-cyan-700">
            Continue shopping →
          </Link>
        </div>
      </section>
    )
  }

  const count = order.items.reduce((sum, { quantity }) => sum + quantity, 0)

  return (
    <section className="container mx-auto px-4 py-10 max-w-3xl">
      <h1 className="text-3xl font-bold text-gray-800">Order Confirmation</h1>

      <div className="mt-6 flex items-start gap-3 rounded-lg bg-cyan-50 px-5 py-4">
        <CheckCircleIcon className="w-7 h-7 text-cyan-600 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-lg font-semibold text-gray-800">Thank you for your purchase</p>
          <p className="text-sm text-gray-600 mt-0.5">
            Order number <span className="font-mono font-semibold text-gray-800">{order.transactionId}</span>
          </p>
        </div>
      </div>

      <ul className="mt-8 border-t border-gray-200">
        {order.items.map(({ product, quantity }) => (
          <li key={product.sku} className="flex items-center gap-4 py-4 border-b border-gray-200">
            <div className="bg-blue-100 rounded-md overflow-hidden flex items-center justify-center w-16 h-16 shrink-0">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl">🧸</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 text-sm leading-snug">{product.name}</p>
              <p className="text-xs text-gray-400 font-mono mt-1 truncate">{product.sku}</p>
              <p className="text-sm text-gray-600 mt-1">Qty {quantity}</p>
            </div>
            {product.price !== null && (
              <span className="font-bold">£{(product.price * quantity).toFixed(2)}</span>
            )}
          </li>
        ))}
      </ul>

      <dl className="mt-6 ml-auto max-w-xs space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-600">Items</dt>
          <dd>{count}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-600">Delivery</dt>
          <dd>Free</dd>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold">
          <dt className="text-gray-800">Total paid</dt>
          <dd className="text-cyan-800">£{order.total.toFixed(2)}</dd>
        </div>
      </dl>

      <div className="mt-10 text-center">
        <Link
          to="/all-products"
          className="inline-flex rounded-full bg-cyan-700 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-800 transition-colors"
        >
          Continue shopping
        </Link>
      </div>
    </section>
  )
}
