import CategoryPage, { type CategoryType } from '@/components/CategoryPage'

const CATEGORIES = ['Feeding']
const ICON = 'https://images.searchandmerch.com/anti-colic-bottles.png'

const FEEDING_TYPES: CategoryType[] = [
  {
    title: 'Bottle Feeding',
    description: 'Anti-colic bottles, sterilisers and prep machines that make a safe, warm feed in minutes.',
    query: 'bottle',
    image: ICON,
  },
  {
    title: 'Breastfeeding',
    description: 'Quiet, portable breast pumps and accessories to fit feeding around your day.',
    query: 'breast pump',
    image: ICON,
  },
  {
    title: 'Weaning',
    description: 'Highchairs, suction bowls, soft spoons and wipe-clean bibs for first tastes and messy mealtimes.',
    query: 'weaning',
    image: ICON,
  },
]

export default function FeedingPage() {
  return (
    <CategoryPage
      categories={CATEGORIES}
      lister="feeding"
      types={FEEDING_TYPES}
      productsHeading="Feeding"
      emptyText="No feeding products found. Try adjusting your filters."
      sectionId="feeding-products"
    />
  )
}
