// Small decorative SVGs used around the site

export function Flower({ className = '', petal = '#f9a8d4', center = '#fde68a' }) {
  return (
    <svg viewBox='0 0 64 64' className={className} aria-hidden='true'>
      <g transform='translate(32 32)'>
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} rx='10' ry='16' cy='-14' fill={petal} transform={`rotate(${angle})`} />
        ))}
        <circle r='8' fill={center} />
      </g>
    </svg>
  )
}

export function Sparkle({ className = '', color = '#f472b6' }) {
  return (
    <svg viewBox='0 0 24 24' className={className} aria-hidden='true'>
      <path d='M12 0c.6 5.4 2.6 9 12 12-9.4 3-11.4 6.6-12 12-.6-5.4-2.6-9-12-12C9.4 9 11.4 5.4 12 0Z' fill={color} />
    </svg>
  )
}

export function Heart({ className = '', color = '#fb7185' }) {
  return (
    <svg viewBox='0 0 24 24' className={className} aria-hidden='true'>
      <path d='M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21Z' fill={color} />
    </svg>
  )
}
