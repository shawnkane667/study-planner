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

export type TaskChanges = Partial<Omit<Task, 'id'>>

export interface TaskPage {
  tasks: Task[]
  total: number
  page: number
  pageSize: number
}

export type TaskFilter = 'all' | 'active' | 'completed'

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
}

export const DEFAULT_CATEGORY = 'Загальне'

export const CATEGORIES = [DEFAULT_CATEGORY, 'React', 'TypeScript', 'JavaScript', 'CSS', 'Git'] as const
