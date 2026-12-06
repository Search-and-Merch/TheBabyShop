import { useSyncExternalStore } from 'react'
import { isBannerOpen, saveChoice, subscribeBanner } from '@/consent'

export default function CookieBanner() {
  const open = useSyncExternalStore(subscribeBanner, isBannerOpen)
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-cyan-100 bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
    >
      <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center gap-4">
        <p className="flex-1 text-sm text-gray-600">
          We'd like to remember what you browse so we can recommend products you'll love. This uses
          a cookie, which we only set if you accept. You can change your mind at any time from
          Cookie settings at the bottom of the page.
        </p>
        <div className="flex gap-3 shrink-0">
          <button
            type="button"
            onClick={() => saveChoice('essential')}
            className="cursor-pointer rounded-full border border-cyan-200 px-5 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50 transition-colors"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => saveChoice('all')}
            className="cursor-pointer rounded-full bg-cyan-600 px-5 py-2 text-sm font-semibold text-white hover:bg-cyan-700 transition-colors"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  )
}
