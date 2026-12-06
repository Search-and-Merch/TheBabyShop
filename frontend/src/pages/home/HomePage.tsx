import CTAVideo from '@/components/CTAVideo'
import FeaturedCategories, { type FeaturedCategory } from '@/components/FeaturedCategories'
import RecommendationWidget from '@/components/RecommendationWidget'
import pramVideo from '@/assets/Engin-Akyurt-Pram.mp4'

const FEATURED_CATEGORIES: FeaturedCategory[] = [
  {
    heading: 'Nursery',
    description: 'Cots, cosy bedding and calming essentials for peaceful nights.',
    to: '/nursery',
    image: 'https://images.searchandmerch.com/happy-mother-lifestyle.png',
  },
  {
    heading: 'Pushchairs',
    description: 'From newborn carrycots to nimble city strollers.',
    to: '/pushchairs',
    image: 'https://images.searchandmerch.com/pushchairs-lifestlye.png',
  },
  {
    heading: 'Car Seats',
    description: 'i-Size and ISOFIX seats for every stage, from the drive home onwards.',
    to: '/car-seats',
    image: 'https://images.searchandmerch.com/car-seats-lifestyle.png',
  },
  {
    heading: 'Feeding',
    description: 'Bottles, breast pumps and weaning kit for every mealtime.',
    to: '/feeding',
    image: 'https://images.searchandmerch.com/feeding-lifestyle.png',
  },
]

export default function HomePage() {
  return (
    <div>
      <CTAVideo
        video={pramVideo}
        heading="Everything your little one needs"
        description="A demo storefront powered by intelligent search & merchandising — curated products, live facets, and personalised recommendations."
        ctaText="Shop Now"
        ctaLink="/all-products"
      />

      <FeaturedCategories categories={FEATURED_CATEGORIES} />

      <RecommendationWidget />
    </div>
  )
}
