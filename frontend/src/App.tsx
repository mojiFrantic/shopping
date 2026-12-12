import { Link, Route, Routes } from 'react-router-dom'
import ProductDetail from './pages/ProductDetail'
import ProductList from './pages/ProductList'

export default function App() {
  return (
    <>
      <header className="header">
        <Link to="/">فروشگاه</Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
        </Routes>
      </main>
    </>
  )
}