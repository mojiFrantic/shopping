import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { ShoppingBag, ShoppingCart } from 'lucide-react'
import { useCart } from './cart/useCart'
import Status from './components/Status'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import PaymentCallback from './pages/PaymentCallback'
import ProductDetail from './pages/ProductDetail'
import ProductList from './pages/ProductList'

function useFocusMainOnNavigation() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
}

export default function App() {
  const { count } = useCart()
  const countText = count.toLocaleString('fa-IR')
  useFocusMainOnNavigation()

  return (
    <>
      <a className="skip-link" href="#main">
        پرش به محتوای اصلی
      </a>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <ShoppingBag size={22} aria-hidden="true" />
            فروشگاه
          </Link>
          <nav aria-label="ناوبری اصلی">
            <Link to="/cart" className="cart-link">
              <ShoppingCart size={20} aria-hidden="true" />
              <span>سبد خرید</span>
              {count > 0 && (
                <span className="badge" aria-hidden="true">
                  {countText}
                </span>
              )}
            </Link>
          </nav>
          <span className="sr-only" role="status">
            {count > 0 ? `${countText} کالا در سبد خرید است` : 'سبد خرید خالی است'}
          </span>
        </div>
      </header>
      <main id="main" className="container" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment/callback" element={<PaymentCallback />} />
          <Route
            path="*"
            element={
              <Status tone="info" title="صفحه پیدا نشد">
                <Link to="/" className="btn btn-secondary">
                  بازگشت به فروشگاه
                </Link>
              </Status>
            }
          />
        </Routes>
      </main>
      <footer className="footer">
        <div className="footer-inner">فروشگاه نمونه</div>
      </footer>
    </>
  )
}
