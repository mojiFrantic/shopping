import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '../cart/useCart'
import Status from '../components/Status'
import { formatPrice } from '../format'

export default function Cart() {
  const { items, total, setQuantity, remove } = useCart()

  if (items.length === 0) {
    return (
      <Status tone="info" title="سبد خرید خالی است">
        <Link to="/products" className="btn btn-secondary">
          مشاهده‌ی محصولات
        </Link>
      </Status>
    )
  }

  return (
    <div>
      <h1>سبد خرید</h1>
      <ul className="cart-list">
        {items.map((item) => (
          <li key={item.slug} className="cart-row">
            <div className="cart-info">
              <Link to={`/products/${item.slug}`}>{item.name}</Link>
              <span className="muted">{formatPrice(item.price)}</span>
            </div>
            <div className="stepper" role="group" aria-label={`تعداد ${item.name}`}>
              <button
                type="button"
                onClick={() => setQuantity(item.slug, item.quantity - 1)}
                disabled={item.quantity <= 1}
                aria-label={`کم کردن تعداد ${item.name}`}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <output>{item.quantity.toLocaleString('fa-IR')}</output>
              <button
                type="button"
                onClick={() => setQuantity(item.slug, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
                aria-label={`زیاد کردن تعداد ${item.name}`}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => remove(item.slug)}
              aria-label={`حذف ${item.name} از سبد`}
            >
              <Trash2 size={18} aria-hidden="true" />
              حذف
            </button>
          </li>
        ))}
      </ul>
      <div className="panel summary">
        <p>
          جمع کل: <strong className="price">{formatPrice(String(total))}</strong>
        </p>
        <Link to="/checkout" className="btn btn-primary">
          ادامه‌ی خرید
        </Link>
      </div>
    </div>
  )
}
