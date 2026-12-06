import { Link, NavLink } from 'react-router'
import SearchBar from './SearchBar'
import theBabyShopLogo from './the-baby-shop-logo.png'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/all-products', label: 'All Products' },
  { to: '/pushchairs', label: 'Pushchairs' },
  { to: '/car-seats', label: 'Car Seats' },
  { to: '/nursery', label: 'Nursery' },
  { to: '/feeding', label: 'Feeding' },
]

export default function Header() {

  const activeNavLinkClass = 'text-cyan-600 border-cyan-500';
  const inactiveNavLinkClass = 'text-gray-600 hover:text-cyan-700 transition-colors';

  return (
    <header className="sticky bg-white border-b-4 border-cyan-500 top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img className="h-9" src={theBabyShopLogo} />
        </Link>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive
                  ? activeNavLinkClass
                  : inactiveNavLinkClass
              }
            >
              {label}
            </NavLink>
          ))}
          <SearchBar />
        </nav>
      </div>
    </header>
  )
}
