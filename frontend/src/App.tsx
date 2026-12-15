import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Heart, Menu, Moon, ShoppingBag, ShoppingCart, Sun, X } from 'lucide-react'
import { useCart } from './cart/useCart'
import Ornament from './components/Ornament'
import Status from './components/Status'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import PaymentCallback from './pages/PaymentCallback'
import ProductDetail from './pages/ProductDetail'
import ProductList from './pages/ProductList'
import Wishlist from './pages/Wishlist'
import { site } from './siteConfig'
import { useTheme } from './theme/useTheme'
import { useWishlist } from './wishlist/useWishlist'

const YEAR = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date())

function useFocusMainOnNavigation() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  )
}

export default function App() {
  const { count } = useCart()
  const wishlist = useWishlist()
  const [menuOpen, setMenuOpen] = useState(false)
  const countText = count.toLocaleString('fa-IR')
  useFocusMainOnNavigation()

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <a className="skip-link" href="#main">
        پرش به محتوای اصلی
      </a>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand" onClick={closeMenu}>
            <ShoppingBag size={22} aria-hidden="true" />
            {site.name}
          </Link>
          <nav
            id="primary-nav"
            className={menuOpen ? 'nav is-open' : 'nav'}
            aria-label="ناوبری اصلی"
          >
            <NavLink to="/" end className="nav-link" onClick={closeMenu}>
              خانه
            </NavLink>
            <NavLink to="/products" className="nav-link" onClick={closeMenu}>
              محصولات
            </NavLink>
            <NavLink to="/wishlist" className="nav-link nav-link-mobile" onClick={closeMenu}>
              علاقه‌مندی‌ها
            </NavLink>
          </nav>
          <div className="header-actions">
            <Link
              to="/wishlist"
              className="icon-btn header-wish"
              aria-label={
                wishlist.count > 0
                  ? `علاقه‌مندی‌ها (${wishlist.count.toLocaleString('fa-IR')})`
                  : 'علاقه‌مندی‌ها'
              }
            >
              <Heart size={20} aria-hidden="true" />
              {wishlist.count > 0 && <span className="badge" aria-hidden="true" />}
            </Link>
            <Link to="/cart" className="cart-link" onClick={closeMenu}>
              <ShoppingCart size={20} aria-hidden="true" />
              <span className="cart-label">سبد خرید</span>
              {count > 0 && (
                <span className="badge badge-count" aria-hidden="true">
                  {countText}
                </span>
              )}
            </Link>
            <ThemeToggle />
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-expanded={menuOpen}
              aria-controls="primary-nav"
              aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
          <span className="sr-only" role="status">
            {count > 0 ? `${countText} کالا در سبد خرید است` : 'سبد خرید خالی است'}
          </span>
        </div>
      </header>
      <main id="main" className="container" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/wishlist" element={<Wishlist />} />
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
        <Ornament className="footer-ornament" />
        <div className="footer-inner">
          <div>
            <p className="footer-brand">{site.name}</p>
            <p className="muted">{site.footerNote}</p>
          </div>
          <nav className="footer-nav" aria-label="پیوندهای پایین صفحه">
            <Link to="/products">محصولات</Link>
            <Link to="/wishlist">علاقه‌مندی‌ها</Link>
            <Link to="/cart">سبد خرید</Link>
          </nav>
          <p className="muted footer-copy">
            © {YEAR} {site.name}
          </p>
        </div>
      </footer>
    </>
  )
}
