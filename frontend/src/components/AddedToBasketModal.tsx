import { Link } from 'react-router'
import { CheckCircleIcon } from '@heroicons/react/20/solid'
import ReviewStars from '@/components/ReviewStars'
import type { BasketItem } from '@/types/Basket'

interface Props {
  item: BasketItem
  onClose: () => void
}

export default function AddedToBasketModal({ item, onClose }: Props) {
  const { name, sku, imageUrl, price, rating } = item.product

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal()
      }}
      onClose={onClose}
      // The content fills the dialog, so a click landing on the dialog itself is on the backdrop
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-labelledby="added-to-basket-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-white shadow-xl backdrop:bg-black/40"
    >
      <div className="p-6">
        <h2 id="added-to-basket-title" className="flex items-center gap-2 text-lg font-bold text-gray-800">
          <CheckCircleIcon className="w-6 h-6 text-cyan-600" aria-hidden="true" />
          Added To Basket
        </h2>

        <div className="mt-5 flex gap-4">
          <div className="bg-blue-100 rounded-md overflow-hidden flex items-center justify-center w-20 h-20 shrink-0">
            {imageUrl ? (
              <img src={imageUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl">🧸</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2">{name}</p>
            <p className="text-xs text-gray-400 font-mono mt-1 truncate">{sku}</p>
            {rating !== null && <ReviewStars rating={rating} size="sm" className="mt-1.5" />}
            {price !== null && <p className="mt-1.5 font-bold text-cyan-800">£{price.toFixed(2)}</p>}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-full border border-cyan-200 px-5 py-2.5 text-sm font-semibold text-cyan-700 hover:bg-cyan-50 transition-colors"
          >
            Continue Shopping
          </button>
          <Link
            to="/basket"
            onClick={onClose}
            className="flex-1 text-center rounded-full bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800 transition-colors"
          >
            Go to Basket
          </Link>
        </div>
      </div>
    </dialog>
  )
}
