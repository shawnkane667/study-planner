import { useMemo, type ReactNode } from 'react'
import { useToasts } from '../hooks/useToasts'
import { ToastContext } from './toast-context'

export function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, toast, dismiss } = useToasts()
  const value = useMemo(() => ({ toasts, toast, dismissToast: dismiss }), [toasts, toast, dismiss])
  return <ToastContext value={value}>{children}</ToastContext>
}
