import { redirect, type LoaderFunctionArgs } from 'react-router'
import { loginPath, safeRedirect } from '../auth/redirect'
import { session } from '../auth/session'

export async function rootLoader() {
  await session.restore()
  return null
}

function currentPath(request: Request): string {
  const url = new URL(request.url)
  return url.pathname + url.search
}

export async function requireUser({ request }: LoaderFunctionArgs) {
  await session.restore()
  const user = session.getUser()
  if (!user) throw redirect(loginPath(currentPath(request)))
  return user
}

export async function loginLoader({ request }: LoaderFunctionArgs) {
  await session.restore()
  if (session.getUser()) {
    throw redirect(safeRedirect(new URL(request.url).searchParams.get('redirectTo')))
  }
  return null
}
