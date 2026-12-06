import CategoryPage, { type CategoryType } from '@/components/CategoryPage'

const CATEGORIES = ['Car Seats']
const ICON = 'https://images.searchandmerch.com/car-seat-placeholder.png'

const CAR_SEAT_TYPES: CategoryType[] = [
  {
    title: 'Rotating Seats',
    description: 'Swivel 360° on their ISOFIX base, so lifting baby in and out is easy on your back, rear or forward facing.',
    query: 'rotating car seat',
    image: ICON,
  },
  {
    title: 'All-in-One Seats',
    description: 'One seat from birth to around 12 years, adjusting harness, headrest and recline as your child grows.',
    query: 'all-in-one car seat',
    image: ICON,
  },
  {
    title: 'High-Back Boosters',
    description: 'i-Size boosters for children from 100 cm, with side-impact protection and a height-adjustable headrest.',
    query: 'booster',
    image: ICON,
  },
]

export default function CarSeatsPage() {
  return (
    <CategoryPage
      categories={CATEGORIES}
      lister="car-seats"
      types={CAR_SEAT_TYPES}
      productsHeading="Car Seats"
      emptyText="No car seats found. Try adjusting your filters."
      sectionId="car-seat-products"
    />
  )
}
