import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import { initialTasks } from '../data/initialTasks'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToasts } from '../hooks/useToasts'
import { taskReducer } from '../reducers/taskReducer'
import { PRIORITY_ORDER, type NewTask, type TaskFilter, type TaskState } from '../types/task'
import { loadTasks, parseTasks, saveTasks, TASKS_STORAGE_KEY } from '../utils/taskStorage'
import { TaskContext, type TaskContextValue } from './task-context'

export const UNDO_DELAY_MS = 5000

const FILTERS: readonly TaskFilter[] = ['all', 'active', 'completed']

function isTaskFilter(value: unknown): value is TaskFilter {
  return FILTERS.includes(value as TaskFilter)
}

function initState(): TaskState {
  return { tasks: loadTasks() ?? initialTasks, pendingDelete: null }
}

export function TaskProvider({ children }: { children: ReactNode }) {

  const [state, dispatch] = useReducer(taskReducer, undefined, initState)

  const [filter, setFilter] = useLocalStorage<TaskFilter>('study-planner:filter', 'all', isTaskFilter)
  const [search, setSearch] = useState('')
  const [sortByPriority, setSortByPriority] = useState(false)
  const { toasts, toast, dismiss: dismissToast } = useToasts()

  const { tasks, pendingDelete } = state

  const onUndoTimeout = useEffectEvent(() => {
    if (!pendingDelete) return
    dispatch({ type: 'confirmDelete' })
    toast.success(`Видалено: ${pendingDelete.label}`)
  })

  const pendingKey = pendingDelete?.key
  useEffect(() => {
    if (pendingKey === undefined) return
    const timer = setTimeout(onUndoTimeout, UNDO_DELAY_MS)
    return () => clearTimeout(timer)
  }, [pendingKey])

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== TASKS_STORAGE_KEY) return
      const synced = parseTasks(event.newValue)
      if (synced) dispatch({ type: 'sync', tasks: synced })
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    if (!saveTasks(tasks)) toast.error('Не вдалося зберегти завдання в браузері')
  }, [tasks, toast])

  const counts = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length
    return { all: tasks.length, completed, active: tasks.length - completed }
  }, [tasks])

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = tasks.filter((task) => {
      if (filter === 'completed' && !task.completed) return false
      if (filter === 'active' && task.completed) return false
      return task.title.toLowerCase().includes(query)
    })
    return sortByPriority
      ? [...filtered].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
      : filtered
  }, [tasks, filter, search, sortByPriority])

  const addTask = useCallback(
    (task: NewTask) => {
      dispatch({ type: 'add', task })
      toast.success(`Завдання «${task.title}» додано`)
    },
    [toast],
  )
  const updateTask = useCallback(
    (id: number, changes: NewTask) => {
      dispatch({ type: 'update', id, changes })
      toast.success('Зміни збережено')
    },
    [toast],
  )
  const toggleTask = useCallback((id: number) => dispatch({ type: 'toggle', id }), [])
  const requestDelete = useCallback(
    (id: number) => {

      if (pendingDelete) toast.success(`Видалено: ${pendingDelete.label}`)
      dispatch({ type: 'requestDelete', id })
    },
    [pendingDelete, toast],
  )
  const undoDelete = useCallback(() => {
    dispatch({ type: 'undoDelete' })
    toast.info('Видалення скасовано')
  }, [toast])
  const clearCompleted = useCallback(() => {
    if (counts.completed === 0) {
      toast.error('Немає виконаних завдань для очищення')
      return
    }

    if (pendingDelete) toast.success(`Видалено: ${pendingDelete.label}`)
    dispatch({ type: 'clearCompleted' })
  }, [counts.completed, pendingDelete, toast])
  const resetTasks = useCallback(() => {
    dispatch({ type: 'reset', tasks: initialTasks })
    toast.info('Дані скинуто до початкового списку')
  }, [toast])

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      visibleTasks,
      counts,
      pendingDelete,
      filter,
      setFilter,
      search,
      setSearch,
      sortByPriority,
      setSortByPriority,
      addTask,
      updateTask,
      toggleTask,
      requestDelete,
      undoDelete,
      clearCompleted,
      resetTasks,
      toast,
      toasts,
      dismissToast,
    }),
    [
      tasks,
      visibleTasks,
      counts,
      pendingDelete,
      filter,
      setFilter,
      search,
      sortByPriority,
      addTask,
      updateTask,
      toggleTask,
      requestDelete,
      undoDelete,
      clearCompleted,
      resetTasks,
      toast,
      toasts,
      dismissToast,
    ],
  )

  return <TaskContext value={value}>{children}</TaskContext>
}
