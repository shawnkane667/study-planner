export interface User {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  role: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface ApiUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  role?: string
}

export interface ApiLoginResponse extends ApiUser {
  accessToken: string
  refreshToken: string
}

export interface ApiRefreshResponse {
  accessToken: string
  refreshToken: string
}
