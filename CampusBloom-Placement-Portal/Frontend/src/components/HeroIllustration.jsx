// Hand-made SVG illustration for the hero section (no external images needed)

function Bloom({ x, y, scale = 1, petal = '#f9a8d4', center = '#fde68a' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} rx='7' ry='11' cy='-10' fill={petal} transform={`rotate(${angle})`} />
      ))}
      <circle r='5.5' fill={center} />
    </g>
  )
}

function Twinkle({ x, y, size = 14, color = '#f472b6', delay = '0s' }) {
  const s = size / 24
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className='animate-twinkle'
        style={{ animationDelay: delay, transformOrigin: '12px 12px' }}
        d='M12 0c.6 5.4 2.6 9 12 12-9.4 3-11.4 6.6-12 12-.6-5.4-2.6-9-12-12C9.4 9 11.4 5.4 12 0Z'
        fill={color}
      />
    </g>
  )
}

export default function HeroIllustration({ className = '' }) {
  return (
    <svg viewBox='0 0 520 460' className={className} role='img' aria-label='Illustration of a student profile on a laptop with an offer letter and flowers'>
      <defs>
        <linearGradient id='blob' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#fbcfe8' />
          <stop offset='1' stopColor='#ddd6fe' />
        </linearGradient>
        <linearGradient id='pinkFill' x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0' stopColor='#ec4899' />
          <stop offset='1' stopColor='#fb7185' />
        </linearGradient>
        <linearGradient id='avatar' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#f472b6' />
          <stop offset='1' stopColor='#c4b5fd' />
        </linearGradient>
        <filter id='soft' x='-20%' y='-20%' width='140%' height='140%'>
          <feDropShadow dx='0' dy='10' stdDeviation='12' floodColor='#ec4899' floodOpacity='0.18' />
        </filter>
      </defs>

      {/* background blob */}
      <path
        d='M260 22c92 0 196 44 216 140 20 96-30 214-136 250-106 36-226 18-284-60C-2 274 6 160 70 92 118 40 186 22 260 22Z'
        fill='url(#blob)'
        opacity='0.85'
      />
      <circle cx='92' cy='96' r='38' fill='#fff' opacity='0.45' />
      <circle cx='452' cy='330' r='26' fill='#fff' opacity='0.5' />

      {/* graduation cap */}
      <g transform='translate(56 46)'>
        <g className='animate-float-slow'>
          <path d='M0 26 44 8l44 18-44 18Z' fill='#7d2e63' />
          <path d='M18 34v16c0 7 12 12 26 12s26-5 26-12V34L44 44Z' fill='#561d45' />
          <path d='M80 29v22' stroke='#fbbf24' strokeWidth='3' strokeLinecap='round' />
          <circle cx='80' cy='54' r='4.5' fill='#fbbf24' />
        </g>
      </g>

      {/* laptop */}
      <g filter='url(#soft)'>
        <rect x='106' y='112' width='308' height='206' rx='20' fill='#fff' stroke='#f9a8d4' strokeWidth='4' />
        <rect x='106' y='112' width='308' height='34' rx='18' fill='#fdf2f8' />
        <rect x='106' y='130' width='308' height='16' fill='#fdf2f8' />
        <circle cx='128' cy='129' r='5' fill='#f472b6' />
        <circle cx='145' cy='129' r='5' fill='#fdba74' />
        <circle cx='162' cy='129' r='5' fill='#c4b5fd' />
        <rect x='250' y='123' width='120' height='12' rx='6' fill='#fce7f3' />

        {/* profile card on screen */}
        <circle cx='160' cy='186' r='28' fill='url(#avatar)' />
        <circle cx='160' cy='178' r='10' fill='#fff' />
        <path d='M141 204c3-11 11-16 19-16s16 5 19 16' fill='#fff' />
        <rect x='202' y='168' width='132' height='12' rx='6' fill='#f9a8d4' />
        <rect x='202' y='188' width='92' height='9' rx='4.5' fill='#f5e3ee' />
        <rect x='202' y='203' width='112' height='9' rx='4.5' fill='#f5e3ee' />

        <rect x='134' y='228' width='58' height='20' rx='10' fill='#fce7f3' />
        <rect x='198' y='228' width='66' height='20' rx='10' fill='#ede9fe' />
        <rect x='270' y='228' width='50' height='20' rx='10' fill='#ffedd5' />
        <text x='163' y='242' textAnchor='middle' fontFamily='Poppins, sans-serif' fontSize='10' fontWeight='600' fill='#be185d'>React</text>
        <text x='231' y='242' textAnchor='middle' fontFamily='Poppins, sans-serif' fontSize='10' fontWeight='600' fill='#6d28d9'>Node.js</text>
        <text x='295' y='242' textAnchor='middle' fontFamily='Poppins, sans-serif' fontSize='10' fontWeight='600' fill='#c2410c'>SQL</text>

        <text x='134' y='274' fontFamily='Poppins, sans-serif' fontSize='10' fontWeight='600' fill='#a8508a'>Profile strength</text>
        <rect x='134' y='280' width='170' height='9' rx='4.5' fill='#fce7f3' />
        <rect x='134' y='280' width='150' height='9' rx='4.5' fill='url(#pinkFill)' />
        <rect x='318' y='266' width='76' height='28' rx='14' fill='url(#pinkFill)' />
        <text x='356' y='284' textAnchor='middle' fontFamily='Poppins, sans-serif' fontSize='11' fontWeight='700' fill='#fff'>Apply ♡</text>
      </g>
      <path d='M76 318h368c0 12-10 20-22 20H98c-12 0-22-8-22-20Z' fill='#fbcfe8' />
      <rect x='226' y='318' width='68' height='7' rx='3.5' fill='#f9a8d4' />

      {/* offer letter card */}
      <g transform='translate(350 30)'>
        <g className='animate-float'>
          <rect width='146' height='92' rx='18' fill='#fff' filter='url(#soft)' />
          <rect x='16' y='18' width='46' height='34' rx='6' fill='#fce7f3' />
          <path d='M16 22l23 16 23-16' fill='none' stroke='#ec4899' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round' />
          <text x='72' y='32' fontFamily='Poppins, sans-serif' fontSize='11' fontWeight='700' fill='#3a0f2e'>Offer</text>
          <text x='72' y='47' fontFamily='Poppins, sans-serif' fontSize='11' fontWeight='700' fill='#3a0f2e'>received!</text>
          <rect x='16' y='64' width='114' height='8' rx='4' fill='#f5e3ee' />
          <path d='M124 6c-3-5-11-3-10 3 1 5 10 9 10 9s9-4 10-9c1-6-7-8-10-3Z' fill='#fb7185' />
        </g>
      </g>

      {/* flower pot */}
      <g transform='translate(28 262)'>
        <path d='M40 46c-6-16-4-34 4-46' stroke='#86efac' strokeWidth='4' fill='none' strokeLinecap='round' />
        <path d='M48 46c4-14 14-24 26-28' stroke='#86efac' strokeWidth='4' fill='none' strokeLinecap='round' />
        <path d='M36 46c-8-10-20-14-30-12' stroke='#86efac' strokeWidth='4' fill='none' strokeLinecap='round' />
        <ellipse cx='58' cy='30' rx='9' ry='4' fill='#4ade80' transform='rotate(-30 58 30)' />
        <Bloom x={44} y={0} scale={1.1} />
        <Bloom x={76} y={16} scale={0.9} petal='#c4b5fd' />
        <Bloom x={6} y={32} scale={0.85} petal='#fda4af' />
        <path d='M14 48h62l-8 44H22Z' fill='#c4b5fd' />
        <rect x='10' y='44' width='70' height='12' rx='6' fill='#a78bfa' />
      </g>

      {/* mug */}
      <g transform='translate(430 262)'>
        <rect x='0' y='16' width='44' height='50' rx='10' fill='#fff' stroke='#f9a8d4' strokeWidth='3' />
        <path d='M44 28c14 0 14 24 0 24' fill='none' stroke='#f9a8d4' strokeWidth='3' />
        <path d='M22 34c-2-4-9-2-8 2 1 4 8 8 8 8s7-4 8-8c1-4-6-6-8-2Z' fill='#fb7185' />
        <path d='M12 10c0-6 6-6 6-12M26 10c0-6 6-6 6-12' stroke='#f9a8d4' strokeWidth='2.5' fill='none' strokeLinecap='round' />
      </g>

      <Twinkle x={34} y={150} size={18} />
      <Twinkle x={470} y={168} size={16} color='#a78bfa' delay='0.8s' />
      <Twinkle x={300} y={64} size={14} color='#fb7185' delay='1.4s' />
      <Twinkle x={226} y={388} size={20} color='#f472b6' delay='0.4s' />
      <Twinkle x={392} y={398} size={12} color='#c084fc' delay='1.8s' />
    </svg>
  )
}
