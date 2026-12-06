import CategoryPage, { type CategoryType } from '@/components/CategoryPage'

const CATEGORIES = ['Pushchairs & Strollers']
const ICON = 'https://images.searchandmerch.com/pram-placeholder.png'

const PUSHCHAIR_TYPES: CategoryType[] = [
  {
    title: 'Travel Systems',
    description: 'A pushchair, carrycot and car seat that work together, so you can move from car to pavement without waking a sleeping baby.',
    query: 'travel system',
    image: ICON,
  },
  {
    title: 'Lightweight Strollers',
    description: 'Compact, one-hand folds that slip into a boot or overhead locker. Ideal for city streets, public transport and holidays.',
    query: 'stroller',
    image: ICON,
  },
  {
    title: 'Double Pushchairs',
    description: 'Side-by-side or tandem designs for twins and siblings close in age, built to fit through standard doorways.',
    query: 'double pushchair',
    image: ICON,
  },
]

export default function PushchairsPage() {
  return (
    <CategoryPage
      categories={CATEGORIES}
      lister="pushchairs"
      types={PUSHCHAIR_TYPES}
      productsHeading="Pushchairs & Strollers"
      emptyText="No pushchairs found. Try adjusting your filters."
      sectionId="pushchair-products"
    />
  )
}
