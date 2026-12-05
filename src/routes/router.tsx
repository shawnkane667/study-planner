import { createBrowserRouter, redirect } from 'react-router'
import StatusMessage from '../components/StatusMessage'
import AppLayout from '../layouts/AppLayout'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import RouteErrorPage from '../pages/RouteErrorPage'
import TaskDetailsPage from '../pages/TaskDetailsPage'
import TasksPage from '../pages/TasksPage'
import { loginLoader, requireUser, rootLoader } from './loaders'

export const router = createBrowserRouter([
  {
    id: 'root',
    path: '/',
    Component: AppLayout,

    loader: rootLoader,

    shouldRevalidate: () => false,
    HydrateFallback: () => <StatusMessage variant="loading">Відновлення сесії…</StatusMessage>,
    ErrorBoundary: RouteErrorPage,
    children: [
      {
        ErrorBoundary: RouteErrorPage,
        children: [
          { index: true, loader: () => redirect('/tasks') },
          {
            path: 'tasks',
            children: [
              { index: true, Component: TasksPage },
              { path: ':taskId', Component: TaskDetailsPage },
            ],
          },
          { path: 'login', loader: loginLoader, Component: LoginPage },
          {
            path: 'profile',
            loader: requireUser,

            lazy: async () => ({ Component: (await import('../pages/ProfilePage')).default }),
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])

