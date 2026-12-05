export type ApiErrorKind = 'http' | 'network' | 'parse' | 'config' | 'abort' | 'unauthorized' | 'unknown'

export class ApiError extends Error {
  readonly kind: ApiErrorKind

  readonly status: number | null

  constructor(kind: ApiErrorKind, message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError('abort', 'Запит скасовано')
  }

  if (error instanceof TypeError) {
    return new ApiError('network', error.message)
  }
  if (error instanceof Error) return new ApiError('unknown', error.message)
  return new ApiError('unknown', String(error))
}

export function isUnauthorizedError(error: unknown): boolean {
  const apiError = normalizeError(error)
  return apiError.kind === 'unauthorized' || apiError.status === 401
}

export function isAbortError(error: unknown): boolean {
  return normalizeError(error).kind === 'abort'
}

export function getErrorMessage(error: unknown): string {
  const apiError = normalizeError(error)
  switch (apiError.kind) {
    case 'network':
      return 'Не вдалося з’єднатися із сервером. Перевірте підключення до інтернету.'
    case 'config':
      return 'Не налаштовано адресу API (VITE_API_URL).'
    case 'parse':
      return 'Сервер повернув некоректні дані.'
    case 'abort':
      return 'Запит скасовано.'
    case 'unauthorized':
      return 'Потрібно увійти в систему.'
    case 'http':
      if (apiError.status === 401) return 'Сесія завершилась. Увійдіть знову.'
      if (apiError.status === 403) return 'Недостатньо прав для цієї дії.'
      if (apiError.status === 404) return 'Завдання не знайдено на сервері.'
      if (apiError.status !== null && apiError.status >= 500) {
        return 'Сервер тимчасово недоступний. Спробуйте пізніше.'
      }
      return `Помилка запиту (${apiError.status}): ${apiError.message}`
    default:
      return 'Сталася неочікувана помилка.'
  }
}
