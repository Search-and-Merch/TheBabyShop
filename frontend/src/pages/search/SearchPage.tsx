import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { fetchProductSearch } from '@/api/productSearch'
import FacetSidebar from '@/components/FacetSidebar'
import InterpretationChips from '@/components/InterpretationChips'
import Pagination from '@/components/Pagination'
import ProductCard from '@/components/ProductCard'
import { ORGANISATION_ID, SEARCH_ID } from '@/constants'
import type { FacetResult, FeedListProduct } from '@/types/ProductList'
import type { InterpretedChip, InterpretedQuery, SearchProduct } from '@/types/ProductSearch'
import { sessionId } from '@/tracking'

const PAGE_SIZE = 12

function parseFacetsFromParams(params: URLSearchParams): Record<string, string[]> {
  const facets: Record<string, string[]> = {}
  params.forEach((value, key) => {
    if (key.startsWith('f_')) {
      const slug = key.slice(2)
      facets[slug] = value.split(',').filter(Boolean)
    }
  })
  return facets
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [products, setProducts] = useState<SearchProduct[]>([])
  const [facets, setFacets] = useState<FacetResult[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [filteredCount, setFilteredCount] = useState(0)
  const [personalised, setPersonalised] = useState(false)
  const [interpreted, setInterpreted] = useState<InterpretedQuery | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const query = searchParams.get('q') ?? ''
  const page = Number(searchParams.get('page') ?? 1)
  const selectedFacets = parseFacetsFromParams(searchParams)
  // Removing the last word chip can leave only filters, which still search.
  const searching = Boolean(query.trim()) || Object.keys(selectedFacets).length > 0

  useEffect(() => {
    if (!searching) {
      setProducts([])
      setFacets([])
      setTotalPages(1)
      setFilteredCount(0)
      setInterpreted(null)
      setLoading(false)
      return
    }

    if (!ORGANISATION_ID || !SEARCH_ID) {
      setError('VITE_ORGANISATION_ID and VITE_SEARCH_ID must be set in .env')
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetchProductSearch({
      searchId: SEARCH_ID,
      organisationId: ORGANISATION_ID,
      query: query.trim(),
      page,
      limit: PAGE_SIZE,
      facets: Object.keys(selectedFacets).length ? selectedFacets : undefined,
      session_id: sessionId(),
    })
      .then((res) => {
        if (cancelled) return
        // A search redirect sends the shopper elsewhere, e.g. "returns" to the returns page.
        // Replace this page in history so Back doesn't redirect again.
        if (res.redirect) {
          const url = new URL(res.redirect, window.location.origin)
          if (url.origin === window.location.origin) {
            navigate(url.pathname + url.search + url.hash, { replace: true })
          } else {
            window.location.replace(url.href)
          }
          return
        }
        setProducts(res.products)
        setFacets(res.facets)
        setTotalPages(res.total_pages)
        setFilteredCount(res.filtered_count)
        setPersonalised(res.personalised ?? false)
        setInterpreted(res.interpreted_query?.relaxed ? null : (res.interpreted_query ?? null))
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [searchParams])

  function handleFacetChange(slug: string, value: string, checked: boolean) {
    const next = new URLSearchParams(searchParams)
    const current = (selectedFacets[slug] ?? []).filter((v) => v !== value)
    if (checked) current.push(value)
    if (current.length) {
      next.set(`f_${slug}`, current.join(','))
    } else {
      next.delete(`f_${slug}`)
    }
    next.delete('page')
    setSearchParams(next)
  }

  /**
   * Searches the rest of the query with the other filters read from it as ordinary facet
   * selections, so they show in the sidebar and aren't read again.
   */
  function handleRemoveChip(removed: InterpretedChip) {
    if (!interpreted) return
    const next = new URLSearchParams(searchParams)
    if (interpreted.text) next.set('q', interpreted.text)
    else next.delete('q')
    for (const [slug, values] of Object.entries(interpreted.facets)) {
      const kept = [...new Set([
        ...(selectedFacets[slug] ?? []),
        ...values.filter((v) => !(slug === removed.facet && v === removed.value)),
      ])]
      if (kept.length) next.set(`f_${slug}`, kept.join(','))
      else next.delete(`f_${slug}`)
    }
    next.delete('page')
    setSearchParams(next)
  }

  function handleClearFacets() {
    const next = new URLSearchParams(searchParams)
    for (const key of [...next.keys()]) {
      if (key.startsWith('f_')) next.delete(key)
    }
    next.delete('page')
    setSearchParams(next)
  }

  function handlePageChange(p: number) {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(p))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {query ? `Search results for "${query}"` : searching ? 'Search results' : 'Search'}
        </h1>
        {loading ? (
          <div className="mt-1 h-5 w-24 bg-gray-100 rounded animate-pulse" />
        ) : !error && searching && (
          <p className="text-sm text-gray-500 mt-1">
            {filteredCount} products
            {personalised && (
              <span className="ml-2 rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-700">
                Sorted for you
              </span>
            )}
          </p>
        )}
        {!loading && interpreted && <InterpretationChips chips={interpreted.chips} onRemove={handleRemoveChip} />}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      <div className="flex max-sm:flex-col gap-8 items-start">
        {searching && <FacetSidebar facets={facets} selected={selectedFacets} onChange={handleFacetChange} onClear={handleClearFacets} />}

        <div className="flex-1 w-full">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-64 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 && !error ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-5xl mb-3">🔍</p>
              <p className="text-base">
                {searching ? 'No products found for your search.' : 'Enter a search term to get started.'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((p, i) => (
                  <ProductCard key={p.id} product={p as unknown as FeedListProduct} index={i} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
