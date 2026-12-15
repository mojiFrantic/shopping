import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { createOrder, errorMessages, startPayment } from '../api'
import { useCart } from '../cart/useCart'
import { formatPrice } from '../format'

export default function Checkout() {
  const { items, total } = useCart()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  if (items.length === 0) return <Navigate to="/cart" replace />

  async function submit() {
    setSubmitting(true)
    setErrors([])
    try {
      const order = await createOrder({
        full_name: fullName,
        email,
        address,
        items: items.map((i) => ({ product: i.slug, quantity: i.quantity })),
      })
      const { payment_url } = await startPayment(order.id)
      window.location.href = payment_url
    } catch (error) {
      setErrors(errorMessages(error))
      setSubmitting(false)
    }
  }

  return (
    <div>
      <header className="page-head">
        <p className="eyebrow">مرحله‌ی ۲ از ۳</p>
        <h1>تکمیل سفارش</h1>
      </header>
      <div className="checkout">
        <form
          className="panel"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          {errors.length > 0 && (
            <div className="alert" role="alert">
              <ul>
                {errors.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </div>
          )}
          <label className="field">
            نام و نام خانوادگی
            <input
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>
          <label className="field">
            ایمیل
            <input
              required
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="field">
            آدرس
            <textarea
              required
              rows={3}
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting && <Loader2 className="spin" size={18} aria-hidden="true" />}
            {submitting ? 'در حال انتقال به درگاه...' : 'پرداخت'}
          </button>
          <p className="muted form-note">پس از ثبت سفارش به درگاه پرداخت منتقل می‌شوید.</p>
        </form>
        <aside className="panel summary" aria-label="خلاصه‌ی سفارش">
          <h2>خلاصه‌ی سفارش</h2>
          <ul className="summary-list">
            {items.map((item) => (
              <li key={item.slug}>
                <span>{item.name}</span>
                <span className="muted">
                  {item.quantity.toLocaleString('fa-IR')} عدد
                </span>
              </li>
            ))}
          </ul>
          <p>
            مبلغ تقریبی: <strong className="price">{formatPrice(String(total))}</strong>
          </p>
          <p className="muted">مبلغ نهایی را سرور هنگام ثبت سفارش محاسبه می‌کند.</p>
        </aside>
      </div>
    </div>
  )
}
