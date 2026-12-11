import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchProductSearch } from '@/api/productSearch'
import { ORGANISATION_ID, SEARCH_ID } from '@/constants'
import type { AutocompleteSection, AutocompleteSuggestions, InterpretedQuery, SearchProduct } from '@/types/ProductSearch'
import { sessionId, track, type SearchClickData } from '@/tracking'

const NO_SUGGESTIONS: AutocompleteSuggestions = { enabled: true, queries: [], attributes: [], sections: [] }

function getStringField(product: SearchProduct, ...keys: string[]): string | undefined {
  for (const key of keys) {
    if (typeof product[key] === 'string') return product[key] as string
  }
}

/** Same identifier as ProductCard: the product's slug, falling back to its SKU */
function productPath(product: SearchProduct): string {
  return `/product/${encodeURIComponent(getStringField(product, 'slug') ?? product.sku)}`
}

/** The suggestion with the part the shopper hasn't typed yet in bold */
function SuggestedQuery({ query, typed }: { query: string, typed: string }) {
  const prefix = typed.toLowerCase()
  if (!query.startsWith(prefix)) return <>{query}</>
  return <>{query.slice(0, prefix.length)}<strong className="font-semibold">{query.slice(prefix.length)}</strong></>
}

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchProduct[]>([])
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestions>(NO_SUGGESTIONS)
  // The filters read from what's been typed so far ("car seats under £200 "), which narrow the products.
  const [interpreted, setInterpreted] = useState<InterpretedQuery | null>(null)
  const [searchedQuery, setSearchedQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  // True while the shopper is using the search bar, so an empty box shows every product.
  const [active, setActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const browsing = active && !query.trim()

  useEffect(() => {
    if (!query.trim() && !browsing) {
      setResults([])
      setSuggestions(NO_SUGGESTIONS)
      setInterpreted(null)
      setSearchedQuery(null)
      setOpen(false)
      setLoading(false)
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        // Autocomplete requests are free and don't count as searches. The query is sent as typed,
        // so a trailing space tells the API the last word is finished. An empty query returns every
        // product, ranked by the search's rules.
        const res = await fetchProductSearch({
          searchId: SEARCH_ID,
          organisationId: ORGANISATION_ID,
          query,
          limit: 5,
          autocomplete: true,
          session_id: sessionId(),
        })
        if (cancelled) return
        setResults(res.products.slice(0, 5))
        setSuggestions(res.suggestions ?? NO_SUGGESTIONS)
        setInterpreted(res.interpreted_query?.relaxed ? null : (res.interpreted_query ?? null))
        setSearchedQuery(query.trim())
        setOpen(true)
      } catch {
        // silently swallow — typeahead failures shouldn't break the UI
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, browsing ? 0 : 150)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, browsing])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setActive(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  /** Tells Search & Merch which suggestion was picked, for the dashboard's click-through report */
  function trackClick(section: SearchClickData['section'], value: string) {
    const typed = query.trim()
    const data: SearchClickData = { section, mode: typed ? 'typed' : 'empty', value, ...(typed && { query: typed }) }
    track('search_click', data)
  }

  /** Leaves the search bar, clearing it, for another page */
  function go(path: string) {
    setQuery('')
    setOpen(false)
    setActive(false)
    navigate(path)
  }

  // The search page runs the full search, and follows a search redirect if one matches.
  function submitSearch(trimmed: string) {
    go(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && query.trim()) {
      submitSearch(query.trim())
    }
    if (e.key === 'Escape') {
      setOpen(false)
      setActive(false)
    }
  }

  // The API orders the sections (the dashboard sets the empty box's); an older API sends only the flat lists.
  const sections: AutocompleteSection[] = suggestions.sections ?? [
    { type: 'queries', title: 'Suggestions', queries: suggestions.queries },
    { type: 'attributes', title: 'Categories', facet: null, attributes: suggestions.attributes },
    { type: 'products', title: 'Products' },
  ].filter(s => s.type === 'products' ? results.length > 0
    : s.type === 'queries' ? suggestions.queries.length > 0 : suggestions.attributes.length > 0) as AutocompleteSection[]
  const hasAnything = sections.length > 0

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { setActive(true); if (searchedQuery !== null) setOpen(true) }}
          onClick={() => { setActive(true); if (searchedQuery !== null) setOpen(true) }}
          placeholder="Search products…"
          className="w-56 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all"
        />
        {loading && (
          <span className="absolute right-3 h-3.5 w-3.5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        )}
      </div>

      {open && searchedQuery && !hasAnything && suggestions.enabled && (
        <div className="absolute left-0 top-full mt-1 w-72 bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3 z-50">
          <p className="text-sm text-gray-500">
            No results for <span className="font-medium text-gray-700">“{searchedQuery}”</span>
          </p>
        </div>
      )}

      {open && hasAnything && (
        <div className="absolute left-0 top-full mt-1 w-72 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50 divide-y divide-gray-100">
          {interpreted && interpreted.chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 px-3 py-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Showing</span>
              {interpreted.chips.map((chip) => (
                <span
                  key={`${chip.facet}:${chip.value}`}
                  className="rounded-full bg-cyan-50 border border-cyan-200 px-2 py-0.5 text-xs font-medium text-cyan-800"
                >
                  {chip.label}
                </span>
              ))}
            </div>
          )}
          {sections.map((section, i) => (
            <div key={`${section.type}:${i}`} className="py-1">
              <p className="px-3 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                {section.title}
              </p>
              <ul>
                {section.type === 'queries' && section.queries.map(({ query: suggested, label }) => (
                  <li key={`q:${suggested}`}>
                    <button
                      onMouseDown={e => { e.preventDefault(); trackClick('queries', suggested); submitSearch(suggested) }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                    >
                      <span className="truncate">{label ?? <SuggestedQuery query={suggested} typed={query.trimStart()} />}</span>
                    </button>
                  </li>
                ))}
                {section.type === 'attributes' && section.attributes.map(({ facet, facet_name, value }) => (
                  <li key={`a:${facet}:${value}`}>
                    <button
                      onMouseDown={e => { e.preventDefault(); trackClick('attributes', value); go(`/all-products?f_${facet}=${encodeURIComponent(value)}`) }}
                      className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                    >
                      <span className="truncate">{value}</span>
                      {section.facet === null && (
                        <span className="shrink-0 text-xs text-gray-400">in {facet_name}</span>
                      )}
                    </button>
                  </li>
                ))}
                {section.type === 'products' && results.map(product => {
                  const name = getStringField(product, 'name', 'title') ?? product.sku
                  const imageUrl = getStringField(product, 'image_url', 'image', 'image_link')
                  const price = typeof product.price === 'number' || typeof product.price === 'string'
                    ? Number(product.price)
                    : null
                  return (
                    <li key={product.id}>
                      <button
                        onMouseDown={e => { e.preventDefault(); trackClick('products', product.sku); go(productPath(product)) }}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-blue-50 transition-colors"
                      >
                        <div className="h-10 w-10 shrink-0 rounded-lg bg-blue-100 overflow-hidden flex items-center justify-center">
                          {imageUrl
                            ? <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
                            : <span className="text-xl">🧸</span>
                          }
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-gray-800">{name}</p>
                          {price !== null && (
                            <p className="text-xs text-blue-600 font-semibold">£{price.toFixed(2)}</p>
                          )}
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
