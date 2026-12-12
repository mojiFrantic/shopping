import { useState } from 'react'
import { Navigate } from 'react-router-dom'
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
      <h1>تکمیل سفارش</h1>
      <p>مبلغ تقریبی: {formatPrice(String(total))}</p>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <label>
          نام و نام خانوادگی
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </label>
        <label>
          ایمیل
          <input
            required
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          آدرس
          <textarea
            required
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        {errors.length > 0 && (
          <ul className="errors">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
        <button className="primary" type="submit" disabled={submitting}>
          {submitting ? 'در حال انتقال...' : 'پرداخت'}
        </button>
      </form>
    </div>
  )
}