import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import { formatPrice } from '../format'

export default function Cart() {
  const { items, total, setQuantity, remove } = useCart()

  if (items.length === 0) {
    return (
      <div>
        <p>سبد خرید خالی است.</p>
        <Link to="/">بازگشت به فروشگاه</Link>
      </div>
    )
  }

  return (
    <div>
      <h1>سبد خرید</h1>
      <ul className="cart-list">
        {items.map((item) => (
          <li key={item.slug} className="cart-row">
            <Link to={`/products/${item.slug}`}>{item.name}</Link>
            <span>{formatPrice(item.price)}</span>
            <span className="qty">
              <button
                onClick={() => setQuantity(item.slug, item.quantity - 1)}
                disabled={item.quantity <= 1}
                aria-label="کم کردن"
              >
                −
              </button>
              {item.quantity.toLocaleString('fa-IR')}
              <button
                onClick={() => setQuantity(item.slug, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
                aria-label="زیاد کردن"
              >
                +
              </button>
            </span>
            <button className="link" onClick={() => remove(item.slug)}>
              حذف
            </button>
          </li>
        ))}
      </ul>
      <p className="price">جمع کل: {formatPrice(String(total))}</p>
      <Link to="/checkout" className="primary">
        ادامه‌ی خرید
      </Link>
    </div>
  )
}