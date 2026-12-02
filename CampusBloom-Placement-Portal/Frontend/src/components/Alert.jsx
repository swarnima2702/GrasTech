import { CircleAlert, CircleCheck } from 'lucide-react'

export default function Alert({ status, className = '' }) {
  if (!status) return null
  const isSuccess = status.type === 'success'

  return (
    <div
      role='status'
      className={`flex items-start gap-3 rounded-2xl px-5 py-4 text-sm font-medium ${
        isSuccess ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100' : 'bg-rose-50 text-rose-800 ring-1 ring-rose-100'
      } ${className}`}
    >
      {isSuccess ? <CircleCheck size={18} className='mt-0.5 shrink-0' /> : <CircleAlert size={18} className='mt-0.5 shrink-0' />}
      <span>{status.message || status.text}</span>
    </div>
  )
}
