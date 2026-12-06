import CategoryPage, { type CategoryType } from '@/components/CategoryPage'

const CATEGORIES = ['Nursery & Bedding', 'Cots & Cribs']

const NURSERY_TYPES: CategoryType[] = [
  {
    title: 'Cots & Cribs',
    description: 'Bedside cribs, Moses baskets and cot beds that convert to toddler beds, all built to current safety standards.',
    query: 'cot',
    image: 'https://images.searchandmerch.com/cream-baby-crib.png',
  },
  {
    title: 'Sleep Essentials',
    description: 'Sleeping bags, fitted sheets and breathable blankets to keep baby comfortable at the right temperature.',
    query: 'sleeping bag',
    image: 'https://images.searchandmerch.com/muslin-blankets-bundle.png',
  },
  {
    title: 'Nursery Furniture',
    description: 'Changing units, nursing chairs and night lights to make those late-night feeds and changes easier.',
    query: 'changing unit',
    image: 'https://images.searchandmerch.com/dark-baby-crib.png',
  },
]

export default function NurseryPage() {
  return (
    <CategoryPage
      categories={CATEGORIES}
      lister="nursery"
      types={NURSERY_TYPES}
      productsHeading="Nursery, Cots & Bedding"
      emptyText="No nursery products found. Try adjusting your filters."
      sectionId="nursery-products"
    />
  )
}
