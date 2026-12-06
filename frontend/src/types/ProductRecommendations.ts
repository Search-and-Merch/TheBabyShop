export interface ScoredProduct {
  id: string
  sku: string
  score: number
  price: number
  [key: string]: unknown
}

export interface ProductRecommendationResult {
  recommendation_id: string
  recommendation_name: string
  feed_id: string | null
  total_count: number
  filtered_count: number
  page: number
  limit: number
  total_pages: number
  products: ScoredProduct[]
  /** True when the shopper's profile was used to order the products. */
  personalised?: boolean
}

export interface ProductRecommendationsRequest {
  organisationId: string
  recommendationId: string
  page: number
  limit: number
  /** From the tracker's getSessionId(); omitted without the shopper's consent. */
  session_id?: string
}
