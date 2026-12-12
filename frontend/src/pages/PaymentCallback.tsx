import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiError, confirmPayment } from '../api'
import { useCart } from '../cart/useCart'

type Outcome = 'loading' | 'paid' | 'cancelled' | 'processed' | 'error'

export default function PaymentCallback() {
  const [params] = useSearchParams()
  const { clear } = useCart()
  const [outcome, setOutcome] = useState<Outcome>('loading')
  const [refId, setRefId] = useState('')
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    confirmPayment(params.get('Authority') ?? '', params.get('Status') ?? '')
      .then((result) => {
        if (result.status === 'paid') {
          setRefId(result.ref_id)
          clear()
          setOutcome('paid')
        } else {
          setOutcome('cancelled')
        }
      })
      .catch((error) => {
        const alreadyDone = error instanceof ApiError && error.status === 404
        setOutcome(alreadyDone ? 'processed' : 'error')
      })
  }, [params, clear])

  if (outcome === 'loading') return <p>در حال بررسی پرداخت...</p>

  if (outcome === 'paid') {
    return (
      <div>
        <h1>پرداخت موفق بود ✅</h1>
        <p>
          شماره‌ی پیگیری: <bdi>{refId}</bdi>
        </p>
        <Link to="/">بازگشت به فروشگاه</Link>
      </div>
    )
  }

  if (outcome === 'cancelled') {
    return (
      <div>
        <h1>پرداخت انجام نشد</h1>
        <p>سفارش لغو شد و سبد خرید شما حفظ شده است.</p>
        <Link to="/cart">بازگشت به سبد خرید</Link>
      </div>
    )
  }

  if (outcome === 'processed') {
    return (
      <div>
        <p>این پرداخت قبلاً بررسی شده است.</p>
        <Link to="/">بازگشت به فروشگاه</Link>
      </div>
    )
  }

  return <p>بررسی پرداخت ممکن نشد. لطفاً کمی بعد دوباره تلاش کنید.</p>
}