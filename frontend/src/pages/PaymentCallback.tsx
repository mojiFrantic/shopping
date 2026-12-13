import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { ApiError, confirmPayment } from '../api'
import { useCart } from '../cart/useCart'
import Status from '../components/Status'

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

  if (outcome === 'loading') {
    return (
      <p className="status" role="status">
        <Loader2 className="spin status-icon" aria-hidden="true" />
        در حال بررسی پرداخت...
      </p>
    )
  }

  if (outcome === 'paid') {
    return (
      <Status tone="success" title="پرداخت با موفقیت انجام شد">
        <p>
          شماره‌ی پیگیری: <bdi>{refId}</bdi>
        </p>
        <Link to="/products" className="btn btn-secondary">
          ادامه‌ی خرید
        </Link>
      </Status>
    )
  }

  if (outcome === 'cancelled') {
    return (
      <Status tone="error" title="پرداخت انجام نشد">
        <p>سفارش لغو شد و سبد خرید شما حفظ شده است.</p>
        <Link to="/cart" className="btn btn-secondary">
          بازگشت به سبد خرید
        </Link>
      </Status>
    )
  }

  if (outcome === 'processed') {
    return (
      <Status tone="info" title="این پرداخت قبلاً بررسی شده است">
        <Link to="/products" className="btn btn-secondary">
          ادامه‌ی خرید
        </Link>
      </Status>
    )
  }

  return (
    <Status tone="error" title="بررسی پرداخت ممکن نشد">
      <p>لطفاً کمی بعد دوباره تلاش کنید.</p>
    </Status>
  )
}
