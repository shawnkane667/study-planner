export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string
  completed: boolean
  priority: Priority
  category: string
}

export type NewTask = Omit<Task, 'id' | 'completed'>

export type TaskFilter = 'all' | 'active' | 'completed'

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
}

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
}

export interface PendingDelete {

  key: number
  taskIds: number[]

  label: string
}

export interface TaskState {
  tasks: Task[]
  pendingDelete: PendingDelete | null
}

export type TaskAction =
  | { type: 'add'; task: NewTask }
  | { type: 'toggle'; id: number }
  | { type: 'update'; id: number; changes: NewTask }
  | { type: 'requestDelete'; id: number }
  | { type: 'clearCompleted' }
  | { type: 'confirmDelete' }
  | { type: 'undoDelete' }
  | { type: 'reset'; tasks: Task[] }

  | { type: 'sync'; tasks: Task[] }
