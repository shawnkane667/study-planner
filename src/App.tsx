import { useState } from 'react'
import Header from './components/Header'
import TaskFilters from './components/TaskFilters'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import TaskStats from './components/TaskStats'
import { initialTasks } from './data/initialTasks'
import type { NewTask, Task, TaskFilter } from './types/task'
import './App.scss'

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [filter, setFilter] = useState<TaskFilter>('all')

  const completedCount = tasks.filter((task) => task.completed).length
  const counts: Record<TaskFilter, number> = {
    all: tasks.length,
    completed: completedCount,
    active: tasks.length - completedCount,
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'completed' && !task.completed) return false
    if (filter === 'active' && task.completed) return false
    return true
  })

  function addTask(newTask: NewTask) {
    setTasks((prev) => {
      const nextId = Math.max(0, ...prev.map((task) => task.id)) + 1
      return [{ ...newTask, id: nextId, completed: false }, ...prev]
    })
  }

  function toggleTask(id: number) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
    )
  }

  function deleteTask(id: number) {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  return (
    <div className="app">
      <Header />
      <main className="app__container">
        <aside className="app__sidebar">
          <TaskForm onAdd={addTask} />
        </aside>
        <div className="app__content">
          <TaskStats tasks={tasks} />
          <TaskFilters value={filter} onChange={setFilter} counts={counts} />
          <TaskList
            tasks={visibleTasks}
            totalCount={tasks.length}
            onToggle={toggleTask}
            onDelete={deleteTask}
          />
        </div>
      </main>
    </div>
  )
}

export default App
