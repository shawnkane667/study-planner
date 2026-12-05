import { useCallback, useEffect, useReducer, useState } from 'react'
import { getErrorMessage, isAbortError } from '../api/errors'
import { initialTaskListState, taskListReducer } from '../reducers/taskListReducer'
import { taskRepository } from '../repositories/taskRepository'
import type { NewTask, Task, TaskChanges } from '../types/task'

export function useTaskList(page: number, pageSize: number) {
  const [state, dispatch] = useReducer(taskListReducer, initialTaskListState)

  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    dispatch({ type: 'fetchStart' })

    taskRepository
      .getPage({ page, pageSize, signal: controller.signal })
      .then((result) => dispatch({ type: 'fetchSuccess', tasks: result.tasks, total: result.total }))
      .catch((error: unknown) => {

        if (isAbortError(error)) return
        dispatch({ type: 'fetchError', error: getErrorMessage(error) })
      })

    return () => controller.abort()
  }, [page, pageSize, reloadKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const createTask = useCallback(async (newTask: NewTask): Promise<Task> => {
    const task = await taskRepository.create(newTask)
    dispatch({ type: 'taskCreated', task })
    return task
  }, [])

  const updateTask = useCallback(async (id: number, changes: TaskChanges): Promise<Task> => {
    const task = await taskRepository.update(id, changes)
    dispatch({ type: 'taskUpdated', task })
    return task
  }, [])

  const toggleTask = useCallback(async (task: Task): Promise<void> => {
    const optimistic = { ...task, completed: !task.completed }
    dispatch({ type: 'taskUpdated', task: optimistic })
    try {
      const saved = await taskRepository.update(task.id, { completed: optimistic.completed })
      dispatch({ type: 'taskUpdated', task: saved })
    } catch (error) {
      dispatch({ type: 'taskUpdated', task })
      throw error
    }
  }, [])

  const deleteTask = useCallback(async (id: number): Promise<void> => {
    await taskRepository.delete(id)
    dispatch({ type: 'taskRemoved', id })
  }, [])

  return { ...state, reload, createTask, updateTask, toggleTask, deleteTask }
}
