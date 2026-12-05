import { useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { session } from '../auth/session'
import { AuthContext, type AuthContextValue } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const current = useSyncExternalStore(session.subscribe, session.get)

  const value = useMemo<AuthContextValue>(
    () => ({
      user: current?.user ?? null,
      accessToken: current?.tokens.accessToken ?? null,
      isAuthenticated: current !== null,
      login: session.login,
      logout: session.logout,
    }),
    [current],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
