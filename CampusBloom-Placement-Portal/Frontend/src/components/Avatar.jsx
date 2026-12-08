import { useState } from 'react'

const gradients = [
  'from-violet-400 to-indigo-300',
  'from-purple-400 to-violet-300',
  'from-indigo-400 to-purple-300',
  'from-indigo-400 to-orange-300',
  'from-purple-400 to-violet-300',
]

function pickGradient(text = '') {
  const sum = [...text].reduce((total, char) => total + char.charCodeAt(0), 0)
  return gradients[sum % gradients.length]
}

function initialsOf(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?'
}

// Shows a picture if available, otherwise pretty gradient initials
export default function Avatar({ name, src, className = 'h-16 w-16 text-xl', rounded = 'rounded-full' }) {
  const [failed, setFailed] = useState(false)

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className={`${className} ${rounded} bg-violet-50 object-cover`}
      />
    )
  }

  return (
    <div
      className={`${className} ${rounded} flex shrink-0 items-center justify-center bg-gradient-to-br ${pickGradient(name)} font-bold text-white`}
      aria-label={name}
    >
      {initialsOf(name)}
    </div>
  )
}
