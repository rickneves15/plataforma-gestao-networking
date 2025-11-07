export function setLocalStorage<T = any>(key: string, value: T) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function getLocalStorage<T = any>(key: string): T | null {
  if (typeof window === 'undefined') return null
  const item = window.localStorage.getItem(key)
  if (!item) return null
  try {
    return JSON.parse(item) as T
  } catch {
    return null
  }
}

export function removeLocalStorage(key: string) {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(key)
}
