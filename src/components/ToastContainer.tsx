import { useToast } from '../hooks/useToast'
import Toast from './Toast'
import './ToastContainer.scss'

function ToastContainer() {
  const { toasts, dismissToast } = useToast()

  return (

    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  )
}

export default ToastContainer
