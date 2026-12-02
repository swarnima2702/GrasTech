export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('bloom_token')

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on ' + API_URL + '?')
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message = data?.message || data?.error || 'Something went wrong'
    throw new Error(message)
  }

  return data
}
