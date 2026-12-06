import { Link } from 'react-router'

export type FeaturedCategory = {
  heading: string
  description: string
  to: string
  image: string
}

type FeaturedCategoriesProps = {
  categories: FeaturedCategory[]
}

export default function FeaturedCategories({ categories }: FeaturedCategoriesProps) {
  return (
    <section className="container mx-auto px-4 py-5">
      {/* Scrolls sideways below lg, edge to edge; four columns from lg up. */}
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {categories.map((category) => (
          <li key={category.to} className="w-[75%] shrink-0 snap-start sm:w-[45%] lg:w-auto">
            <FeaturedCategoryCard {...category} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function FeaturedCategoryCard({ heading, description, to, image }: FeaturedCategory) {
  return (
    <Link
      to={to}
      className="group relative block aspect-square overflow-hidden rounded-xl shadow-sm"
    >
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover brightness-80 transition-transform duration-500 group-hover:scale-105"
      />
      {/* Keeps the white text readable over light parts of the photo. */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/50 to-transparent" />
      <div className="absolute inset-x-5 bottom-5 text-white drop-shadow-lg">
        <h2 className="text-2xl font-bold">{heading}</h2>
        <p className="mt-1 text-sm text-white/90">{description}</p>
      </div>
    </Link>
  )
}
