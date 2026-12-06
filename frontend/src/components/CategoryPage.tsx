import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchProductList } from '@/api/productList'
import FacetSidebar from '@/components/FacetSidebar'
import Pagination from '@/components/Pagination'
import ProductCard from '@/components/ProductCard'
import { FEED_ID, ORGANISATION_ID } from '@/constants'
import { track } from '@/tracking'
import type { FacetResult, FeedListProduct } from '@/types/ProductList'

const PAGE_SIZE = 12
const CATEGORY_SLUG = 'category'

export type CategoryType = {
  title: string
  description: string
  query: string
  image: string
}

type CategoryPageProps = {
  /** Category values the page is locked to. Pass a module-level constant so the fetch effect stays stable. */
  categories: string[]
  /** `lister` name sent with the `view_lister` tracking event. */
  lister: string
  types: CategoryType[]
  productsHeading: string
  emptyText: string
  sectionId: string
}

function parseFacetsFromParams(params: URLSearchParams, categories: string[]): Record<string, string[]> {
  const facets: Record<string, string[]> = {}
  params.forEach((value, key) => {
    if (key.startsWith('f_')) {
      const slug = key.slice(2)
      const values = value.split(',').filter(Boolean)
      if (slug === CATEGORY_SLUG) {
        // A single-category page has no category filter; a multi-category one only allows its own.
        if (categories.length < 2) return
        const allowed = values.filter((v) => categories.includes(v))
        if (allowed.length) facets[slug] = allowed
        return
      }
      facets[slug] = values
    }
  })
  return facets
}

export default function CategoryPage({
  categories,
  lister,
  types,
  productsHeading,
  emptyText,
  sectionId,
}: CategoryPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get('page') ?? 1)
  const selectedFacets = parseFacetsFromParams(searchParams, categories)

  const [products, setProducts] = useState<FeedListProduct[]>([])
  const [facets, setFacets] = useState<FacetResult[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [filteredCount, setFilteredCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!ORGANISATION_ID || !FEED_ID) {
      setError('VITE_ORGANISATION_ID and VITE_FEED_ID must be set in .env')
      setLoading(false)
      return
    }

    const page = Number(searchParams.get('page') ?? 1)
    const selectedFacets = parseFacetsFromParams(searchParams, categories)
    const requestFacets = { [CATEGORY_SLUG]: categories, ...selectedFacets }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetchProductList({
      feedId: FEED_ID,
      organisationId: ORGANISATION_ID,
      page,
      limit: PAGE_SIZE,
      facets: requestFacets,
    })
      .then((res) => {
        if (cancelled) return
        setProducts(res.products)
        setFacets(
          res.facets.flatMap((f) => {
            if (f.slug !== CATEGORY_SLUG) return [f]
            if (categories.length < 2) return []
            return [{ ...f, values: f.values.filter((v) => categories.includes(v.value)) }]
          }),
        )
        setTotalPages(res.total_pages)
        setFilteredCount(res.filtered_count)
        track('view_lister', {
          lister,
          feed_id: res.feed_id,
          page: res.page,
          facets: requestFacets,
          filtered_count: res.filtered_count,
          product_ids: res.products.map((p) => p.id),
        })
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
  }, [searchParams, categories, lister])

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
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div>
      <section className="container mx-auto px-4 py-6">
        <div className="grid gap-8 md:grid-cols-3">
          {types.map(type => (
            <div key={type.title} className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <img className="w-16" src={type.image} alt="" />
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{type.title}</h2>
              <p className="text-sm text-gray-500 mb-4 leading-relaxed">{type.description}</p>
              <Link
                to={`/search?q=${encodeURIComponent(type.query)}`}
                className="text-sm underline font-semibold text-cyan-600 hover:text-cyan-700"
              >
                Search {type.title.toLowerCase()} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section id={sectionId} className="container mx-auto px-4 pb-16 scroll-mt-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{productsHeading}</h2>
          {loading ? (
            <div className="mt-1 h-5 w-24 bg-gray-100 rounded animate-pulse" />
          ) : !error && (
            <p className="text-sm text-gray-500 mt-1">{filteredCount} products</p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
            {error}
          </div>
        )}

        <div className="flex max-sm:flex-col gap-8 items-start">
          <FacetSidebar facets={facets} selected={selectedFacets} onChange={handleFacetChange} onClear={handleClearFacets} />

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
                <p className="text-base">{emptyText}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {products.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
                <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
