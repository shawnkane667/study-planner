import { httpClient } from '../api/httpClient'
import type {
  ApiLoginResponse,
  ApiRefreshResponse,
  ApiUser,
  AuthTokens,
  LoginCredentials,
  User,
} from '../types/auth'

const TOKEN_LIFETIME_MINUTES = 30

export function toUser(apiUser: ApiUser): User {
  return {
    id: apiUser.id,
    username: apiUser.username,
    email: apiUser.email,
    firstName: apiUser.firstName,
    lastName: apiUser.lastName,
    image: apiUser.image,
    role: apiUser.role ?? 'user',
  }
}

export const authRepository = {

  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const response = await httpClient.post<ApiLoginResponse>('auth/login', {
      ...credentials,
      expiresInMins: TOKEN_LIFETIME_MINUTES,
    })
    return { accessToken: response.accessToken, refreshToken: response.refreshToken }
  },

  async me(signal?: AbortSignal): Promise<User> {
    const apiUser = await httpClient.get<ApiUser>('auth/me', { auth: true, signal })
    return toUser(apiUser)
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const response = await httpClient.post<ApiRefreshResponse>('auth/refresh', {
      refreshToken,
      expiresInMins: TOKEN_LIFETIME_MINUTES,
    })
    return { accessToken: response.accessToken, refreshToken: response.refreshToken }
  },
}
