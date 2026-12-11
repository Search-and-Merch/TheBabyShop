import { Routes, Route } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import CookieBanner from './components/CookieBanner'
import HomePage from './pages/home/HomePage'
import ShopPage from './pages/shop/ShopPage'
import SearchPage from './pages/search/SearchPage'
import PushchairsPage from './pages/pushchairs/PushchairsPage'
import CarSeatsPage from './pages/car-seats/CarSeatsPage'
import NurseryPage from './pages/nursery/NurseryPage'
import FeedingPage from './pages/feeding/FeedingPage'
import ProductPage from './pages/product/ProductPage'
import BasketPage from './pages/basket/BasketPage'
import OrderConfirmationPage from './pages/order-confirmation/OrderConfirmationPage'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/all-products" element={<ShopPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/pushchairs" element={<PushchairsPage />} />
          <Route path="/car-seats" element={<CarSeatsPage />} />
          <Route path="/nursery" element={<NurseryPage />} />
          <Route path="/feeding" element={<FeedingPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/basket" element={<BasketPage />} />
          <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
        </Routes>
      </main>
      <Footer />
      <CookieBanner />
    </div>
  )
}
