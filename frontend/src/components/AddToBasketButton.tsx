import { useState } from 'react'
import { CheckIcon, ShoppingBagIcon } from '@heroicons/react/20/solid'
import { addToBasket } from '@/api/basket'
import AddedToBasketModal from '@/components/AddedToBasketModal'
import { track } from '@/tracking'
import type { BasketItem, BasketProduct } from '@/types/Basket'

interface Props {
  product: BasketProduct
  disabled?: boolean
  className?: string
}

export default function AddToBasketButton({ product, disabled = false, className = '' }: Props) {
  const [status, setStatus] = useState<'idle' | 'adding' | 'added' | 'error'>('idle')
  const [added, setAdded] = useState<BasketItem | null>(null)

  const handleClick = async () => {
    track('add_to_basket', { product_id: product.id, sku: product.sku, quantity: 1, price: product.price })
    setStatus('adding')
    try {
      await addToBasket(product, 1)
      setStatus('added')
      setAdded({ product, quantity: 1 })
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || status === 'adding'}
        className="inline-flex items-center gap-2 rounded-full bg-cyan-700 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
      >
        {status === 'added' ? (
          <CheckIcon className="w-5 h-5" aria-hidden="true" />
        ) : (
          <ShoppingBagIcon className="w-5 h-5" aria-hidden="true" />
        )}
        {status === 'adding' ? 'Adding…' : status === 'added' ? 'Added to basket' : 'Add to basket'}
      </button>
      {status === 'error' && (
        <p role="alert" className="mt-2 text-sm text-red-700">Couldn't add to basket. Please try again.</p>
      )}
      {added && <AddedToBasketModal item={added} onClose={() => setAdded(null)} />}
    </div>
  )
}
