// Small building blocks shared by the student & company dashboards

const tones = {
  pink: 'border-violet-100 bg-violet-50 text-violet-600',
  violet: 'border-indigo-100 bg-indigo-50 text-indigo-600',
  rose: 'border-indigo-100 bg-indigo-50 text-indigo-500',
  peach: 'border-orange-100 bg-orange-50 text-orange-500',
  mint: 'border-emerald-100 bg-emerald-50 text-emerald-600',
}

export function StatCard({ label, value, icon: Icon, tone = 'pink', note }) {
  return (
    <div className={`rounded-3xl border p-4 sm:p-6 ${tones[tone]}`}>
      <div className='flex items-start justify-between gap-2'>
        <p className='text-xs font-semibold text-plum-700 sm:text-sm'>{label}</p>
        {Icon && (
          <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80'>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className='mt-3 text-2xl font-bold text-plum-950 sm:text-3xl'>{value}</p>
      {note && <p className='mt-1 text-xs text-plum-500'>{note}</p>}
    </div>
  )
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className='flex gap-2 overflow-x-auto rounded-full bg-white p-1.5 shadow-sm ring-1 ring-violet-100'>
      {tabs.map((tab) => (
        <button
          key={tab}
          type='button'
          onClick={() => onChange(tab)}
          className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${
            active === tab ? 'bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-md shadow-violet-200' : 'text-plum-700 hover:bg-violet-50'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}

const badgeStyles = {
  Applied: 'bg-sky-100 text-sky-700',
  Selected: 'bg-emerald-100 text-emerald-700',
  Offered: 'bg-emerald-100 text-emerald-700',
  Open: 'bg-emerald-100 text-emerald-700',
  'In review': 'bg-amber-100 text-amber-700',
  Reviewing: 'bg-amber-100 text-amber-700',
  Interview: 'bg-indigo-100 text-indigo-700',
  'Not selected': 'bg-rose-100 text-rose-700',
  Closed: 'bg-slate-200 text-slate-600',
}

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ${badgeStyles[status] || 'bg-violet-100 text-violet-700'}`}>
      {status}
    </span>
  )
}

export function ProgressBar({ value, className = 'h-2.5' }) {
  return (
    <div className={`overflow-hidden rounded-full bg-violet-100 ${className}`}>
      <div className='h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-700' style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Panel({ children, className = '' }) {
  return <div className={`card-bloom mt-6 p-5 sm:p-8 ${className}`}>{children}</div>
}
