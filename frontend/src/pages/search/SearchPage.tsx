import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { fetchProductSearch } from '@/api/productSearch'
import FacetSidebar from '@/components/FacetSidebar'
import Pagination from '@/components/Pagination'
import ProductCard from '@/components/ProductCard'
import { ORGANISATION_ID, SEARCH_ID } from '@/constants'
import type { FacetResult, FeedListProduct } from '@/types/ProductList'
import type { SearchProduct } from '@/types/ProductSearch'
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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const query = searchParams.get('q') ?? ''
  const page = Number(searchParams.get('page') ?? 1)
  const selectedFacets = parseFacetsFromParams(searchParams)

  useEffect(() => {
    if (!query.trim()) {
      setProducts([])
      setFacets([])
      setTotalPages(1)
      setFilteredCount(0)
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
          {query ? `Search results for "${query}"` : 'Search'}
        </h1>
        {loading ? (
          <div className="mt-1 h-5 w-24 bg-gray-100 rounded animate-pulse" />
        ) : !error && query && (
          <p className="text-sm text-gray-500 mt-1">
            {filteredCount} products
            {personalised && (
              <span className="ml-2 rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-700">
                Sorted for you
              </span>
            )}
          </p>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      <div className="flex max-sm:flex-col gap-8 items-start">
        {query && <FacetSidebar facets={facets} selected={selectedFacets} onChange={handleFacetChange} onClear={handleClearFacets} />}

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
                {query ? 'No products found for your search.' : 'Enter a search term to get started.'}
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
