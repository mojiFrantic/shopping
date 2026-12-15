import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, X } from 'lucide-react'
import { ToastContext, type ToastAction } from './ToastContext'

interface ToastItem {
  id: number
  message: string
  action?: ToastAction
}

const DURATION_MS = 4000
const MAX_VISIBLE = 3

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, number>())

  useEffect(() => {
    const active = timers.current
    return () => {
      active.forEach((timer) => window.clearTimeout(timer))
      active.clear()
    }
  }, [])

  function dismiss(id: number) {
    window.clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((current) => current.filter((t) => t.id !== id))
  }

  function notify(message: string, action?: ToastAction) {
    const id = nextId.current++
    setToasts((current) => [...current, { id, message, action }].slice(-MAX_VISIBLE))
    timers.current.set(
      id,
      window.setTimeout(() => dismiss(id), DURATION_MS),
    )
  }

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <CircleCheck size={18} aria-hidden="true" />
            <span>{toast.message}</span>
            {toast.action && (
              <Link to={toast.action.to} onClick={() => dismiss(toast.id)}>
                {toast.action.label}
              </Link>
            )}
            <button
              type="button"
              className="toast-close"
              aria-label="بستن پیام"
              onClick={() => dismiss(toast.id)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
