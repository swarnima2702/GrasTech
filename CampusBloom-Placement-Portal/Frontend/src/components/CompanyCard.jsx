import { useNavigate } from 'react-router-dom'
import { Briefcase, IndianRupee, MapPin } from 'lucide-react'

const logoColors = [
  'bg-violet-100 text-violet-600',
  'bg-indigo-100 text-indigo-600',
  'bg-indigo-100 text-indigo-600',
  'bg-purple-100 text-purple-600',
  'bg-orange-100 text-orange-500',
]

const colorFor = (name = '') => logoColors[name.length % logoColors.length]

export default function CompanyCard({ name, role, salaryPackage, location, about, perks = [], status = 'Open', badge, actionLabel = 'View Details', onViewDetails }) {
  const navigate = useNavigate()
  const handleViewDetails = onViewDetails || (() => navigate('/companies'))
  const isOpen = status !== 'Closed'

  return (
    <div className='card-bloom group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-200/60'>
      <div className='flex items-start justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold ${colorFor(name)}`}>
            {name?.charAt(0) || 'C'}
          </div>
          <div>
            <p className='text-[11px] font-semibold uppercase tracking-[0.25em] text-violet-400'>{isOpen ? 'Hiring now' : 'Drive closed'}</p>
            <h2 className='mt-1 text-xl font-bold text-plum-950'>{name}</h2>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge ? 'bg-sky-50 text-sky-700' : isOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
          {badge || (isOpen ? 'Open' : 'Closed')}
        </span>
      </div>

      <p className='mt-4 line-clamp-2 text-sm leading-6 text-plum-700/80'>{about || `Campus drive for ${role}.`}</p>

      <div className='mt-5 grid grid-cols-2 gap-3 text-sm'>
        <div className='rounded-2xl bg-violet-50/70 p-4'>
          <p className='flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-violet-600'><Briefcase size={13} /> Role</p>
          <p className='mt-1 font-semibold text-plum-950'>{role}</p>
        </div>
        <div className='rounded-2xl bg-indigo-50/70 p-4'>
          <p className='flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-500'><IndianRupee size={13} /> Package</p>
          <p className='mt-1 font-semibold text-plum-950'>{salaryPackage}</p>
        </div>
      </div>

      <div className='mt-4 flex flex-wrap gap-2'>
        {location && (
          <span className='chip inline-flex items-center gap-1 bg-indigo-50'><MapPin size={12} /> {location}</span>
        )}
        {perks.slice(0, 3).map((perk) => (
          <span key={perk} className='chip bg-white ring-1 ring-violet-100'>{perk}</span>
        ))}
      </div>

      <div className='mt-auto pt-6'>
        <button type='button' onClick={handleViewDetails} className='btn-bloom w-full'>
          {actionLabel}
        </button>
      </div>
    </div>
  )
}
