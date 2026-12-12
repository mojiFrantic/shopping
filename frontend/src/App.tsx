import { Link, Route, Routes } from 'react-router-dom'
import { useCart } from './cart/useCart'
import Cart from './pages/Cart'
import ProductDetail from './pages/ProductDetail'
import ProductList from './pages/ProductList'
import Checkout from './pages/Checkout'
import PaymentCallback from './pages/PaymentCallback'

export default function App() {
  const { count } = useCart()

  return (
    <>
      <header className="header">
        <Link to="/">فروشگاه</Link>
        <Link to="/cart">سبد خرید ({count.toLocaleString('fa-IR')})</Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment/callback" element={<PaymentCallback />} />
        </Routes>
      </main>
    </>
  )
}