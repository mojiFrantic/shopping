import { useContext } from 'react'
import { ToastContext, type ToastContextValue } from './ToastContext'

// Without a provider (isolated component tests) notifications are ignored.
const silent: ToastContextValue = { notify: () => {} }

export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? silent
}
