import { useTaskContext } from '../hooks/useTaskContext'
import Toast from './Toast'
import UndoToast from './UndoToast'
import './ToastContainer.scss'

function ToastContainer() {
  const { toasts, dismissToast } = useTaskContext()

  return (

    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
      <UndoToast />
    </div>
  )
}

export default ToastContainer
