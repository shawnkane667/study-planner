import { ApiError } from '../api/errors'
import { hasAccessToken, httpClient } from '../api/httpClient'
import type {
  ApiDeletedTodo,
  ApiTodo,
  CreateTodoPayload,
  TodosResponse,
  UpdateTodoPayload,
} from '../types/api'
import {
  DEFAULT_CATEGORY,
  type NewTask,
  type Task,
  type TaskAuthor,
  type TaskChanges,
  type TaskPage,
} from '../types/task'

const TODOS_PATH = 'todos'

const patches = new Map<number, TaskChanges>()

let createdTasks: Task[] = []
const deletedIds = new Set<number>()

function isCreatedLocally(id: number): boolean {
  return createdTasks.some((task) => task.id === id)
}

function toTask(todo: ApiTodo): Task {
  const task: Task = {
    id: todo.id,
    title: todo.todo,
    description: '',
    completed: todo.completed,
    priority: 'medium',
    category: DEFAULT_CATEGORY,
    createdBy: `Користувач #${todo.userId}`,
    createdAt: null,
  }
  return { ...task, ...patches.get(todo.id) }
}

function toUpdatePayload(changes: TaskChanges): UpdateTodoPayload {
  const payload: UpdateTodoPayload = {}
  if (changes.title !== undefined) payload.todo = changes.title
  if (changes.completed !== undefined) payload.completed = changes.completed
  return payload
}

function notFound(id: number): ApiError {
  return new ApiError('http', `Todo with id '${id}' not found`, 404)
}

function uniqueId(serverId: number): number {
  const taken = createdTasks.map((task) => task.id)
  return Math.max(serverId, ...taken.map((id) => id + 1))
}

function requireAuth(): void {
  if (!hasAccessToken()) throw new ApiError('unauthorized', 'Authentication required')
}

export interface GetPageParams {
  page: number
  pageSize: number
  signal?: AbortSignal
}

export const taskRepository = {

  async getPage({ page, pageSize, signal }: GetPageParams): Promise<TaskPage> {
    const response = await httpClient.get<TodosResponse>(TODOS_PATH, {
      query: { limit: pageSize, skip: (page - 1) * pageSize },
      signal,
    })
    const serverTasks = response.todos.filter((todo) => !deletedIds.has(todo.id)).map(toTask)

    const tasks = page === 1 ? [...createdTasks, ...serverTasks] : serverTasks
    return {
      tasks,
      total: response.total + createdTasks.length - deletedIds.size,
      page,
      pageSize,
    }
  },

  async getById(id: number, signal?: AbortSignal): Promise<Task> {
    if (deletedIds.has(id)) throw notFound(id)

    const created = createdTasks.find((task) => task.id === id)
    if (created) return created
    const todo = await httpClient.get<ApiTodo>(`${TODOS_PATH}/${id}`, { signal })
    return toTask(todo)
  },

  async create(newTask: NewTask, author: TaskAuthor): Promise<Task> {
    const payload: CreateTodoPayload = { todo: newTask.title, completed: false, userId: author.id }
    const todo = await httpClient.post<ApiTodo>(`${TODOS_PATH}/add`, payload, { auth: true })
    const task: Task = {
      ...newTask,
      id: uniqueId(todo.id),
      title: todo.todo,
      completed: todo.completed,
      createdBy: author.username,
      createdAt: new Date().toISOString(),
    }
    createdTasks = [task, ...createdTasks]
    return task
  },

  async update(id: number, changes: TaskChanges): Promise<Task> {
    requireAuth()
    if (deletedIds.has(id)) throw notFound(id)

    if (isCreatedLocally(id)) {

      createdTasks = createdTasks.map((task) => (task.id === id ? { ...task, ...changes } : task))
      return createdTasks.find((task) => task.id === id)!
    }

    const payload = toUpdatePayload(changes)
    const todo =
      Object.keys(payload).length > 0
        ? await httpClient.patch<ApiTodo>(`${TODOS_PATH}/${id}`, payload, { auth: true })
        : await httpClient.get<ApiTodo>(`${TODOS_PATH}/${id}`)

    const confirmed: TaskChanges = {}
    if (payload.todo !== undefined) confirmed.title = todo.todo
    if (payload.completed !== undefined) confirmed.completed = todo.completed
    patches.set(id, { ...patches.get(id), ...changes, ...confirmed })
    return toTask(todo)
  },

  async delete(id: number): Promise<void> {
    requireAuth()
    if (isCreatedLocally(id)) {
      createdTasks = createdTasks.filter((task) => task.id !== id)
      return
    }
    const response = await httpClient.delete<ApiDeletedTodo>(`${TODOS_PATH}/${id}`, { auth: true })
    if (!response.isDeleted) throw new ApiError('unknown', 'Todo was not deleted')
    deletedIds.add(id)
    patches.delete(id)
  },
}
