import { createContext } from 'react'

export interface ToastAction {
  to: string
  label: string
}

export interface ToastContextValue {
  notify: (message: string, action?: ToastAction) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
