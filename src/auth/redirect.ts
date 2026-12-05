export function loginPath(redirectTo?: string): string {
  return redirectTo && redirectTo !== '/login'
    ? `/login?redirectTo=${encodeURIComponent(redirectTo)}`
    : '/login'
}

export function safeRedirect(target: string | null, fallback = '/tasks'): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return fallback
  return target
}
