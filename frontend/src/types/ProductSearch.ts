import type { FacetResult } from './ProductList'

export interface ProductSearchRequest {
  searchId: string
  organisationId: string
  query: string
  page?: number
  limit?: number
  facets?: Record<string, string[]>
  /** Keystroke request: returns suggestions and a few products, isn't charged or recorded, and never redirects */
  autocomplete?: boolean
  /** From the tracker's getSessionId(); omitted without the shopper's consent */
  session_id?: string
}

export interface SearchProduct {
  id: string
  sku: string
  score: number
  [key: string]: unknown
}

export interface ProductSearchResult {
  search_id: string
  total_count: number
  /** Matches left after facet filters */
  filtered_count: number
  redirect: string | null
  page: number
  limit: number
  total_pages: number
  products: SearchProduct[]
  facets: FacetResult[]
  /** True when the shopper's profile was used to order the products */
  personalised?: boolean
  /** Only set when the request had `autocomplete: true` */
  suggestions: AutocompleteSuggestions | null
  /** Filters read out of the query ("nike under £80"), or null when none were */
  interpreted_query?: InterpretedQuery | null
}

export interface InterpretedQuery {
  /** The query without the parts read as filters */
  text: string
  /** The filters read, in the request's `facets` format */
  facets: Record<string, string[]>
  chips: InterpretedChip[]
  /** True when the filters found nothing, so the query was matched as typed instead */
  relaxed: boolean
}

export interface InterpretedChip {
  facet: string
  facet_name: string
  value: string
  /** What to show, e.g. "Under £80" */
  label: string
  /** The words of the query it was read from */
  matched: string
}

export interface SuggestedQuery {
  /** What to search when it's picked */
  query: string
  /** Shown instead of the query when set in the dashboard */
  label?: string | null
  /** Pinned to the top by a merchandiser */
  pinned?: boolean
}

export interface SuggestedAttribute {
  facet: string
  facet_name: string
  value: string
}

/** A group of suggestions, in the order to show them. A products section marks where `products` go */
export type AutocompleteSection =
  | { type: 'queries', title: string, queries: SuggestedQuery[] }
  | { type: 'attributes', title: string, facet: string | null, attributes: SuggestedAttribute[] }
  | { type: 'products', title: string }

export interface AutocompleteSuggestions {
  /** False when autocomplete is turned off for the feed */
  enabled: boolean
  queries: SuggestedQuery[]
  attributes: SuggestedAttribute[]
  /** What to show, in order, as set up under Search → Autocomplete in the dashboard */
  sections: AutocompleteSection[]
}
