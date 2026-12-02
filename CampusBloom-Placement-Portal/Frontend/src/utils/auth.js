const TOKEN_KEY = 'bloom_token'
const USER_KEY = 'bloom_user'
const ROLE_KEY = 'bloom_role'
export const AUTH_EVENT = 'bloom-auth-changed'

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function getStoredAuth() {
  const token = localStorage.getItem(TOKEN_KEY)
  const user = readJson(USER_KEY, null)
  const role = localStorage.getItem(ROLE_KEY)

  if (token && user) {
    return { token, user, role: role || 'student' }
  }

  return null
}

export function saveAuth({ token, user, role }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  localStorage.setItem(ROLE_KEY, role)
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(ROLE_KEY)
  window.dispatchEvent(new Event(AUTH_EVENT))
}

// keeps the saved user in sync after a profile edit
export function updateStoredUser(updates) {
  const auth = getStoredAuth()
  if (!auth?.user) throw new Error('No active profile found.')

  const nextUser = { ...auth.user, ...updates }
  saveAuth({ token: auth.token, user: nextUser, role: auth.role })
  return nextUser
}

export function getDisplayName(user) {
  return user?.name || user?.companyName || user?.email?.split('@')[0] || 'there'
}

export const dashboardPath = (role) => (role === 'company' ? '/dashboard/company' : '/dashboard/student')
