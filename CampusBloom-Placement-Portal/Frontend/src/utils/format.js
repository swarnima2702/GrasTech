export const splitSkills = (skills) =>
  String(skills || '')
    .split(',')
    .map((skill) => skill.trim())
    .filter((skill) => skill && skill !== 'Not provided')

export function timeAgo(date) {
  if (!date) return 'recently'
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days > 1 ? 's' : ''} ago`
}

export function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

// "25 LPA", "6.5 LPA", "8 LPA (PPO)" -> 25, 6.5, 8
export const parseLpa = (text) => {
  const match = String(text ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/)
  return match ? Number(match[0]) : 0
}

// "20 Dec, 11:00 am"
export function formatDateTime(date) {
  if (!date) return ''
  return new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

// { day: '20', month: 'Dec' } for the little calendar tiles
export function dayAndMonth(date) {
  const d = new Date(date)
  return { day: String(d.getDate()), month: d.toLocaleString('en-IN', { month: 'short' }) }
}

// value for <input type="datetime-local"> in the viewer's own timezone
export function toLocalInputValue(date) {
  if (!date) return ''
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
