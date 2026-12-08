import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ eyebrow, title, onClose, children, size = 'max-w-2xl' }) {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-plum-950/40 px-4 py-6 backdrop-blur-sm'
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div role='dialog' aria-modal='true' className={`max-h-[90vh] w-full ${size} overflow-y-auto rounded-[32px] border border-violet-100 bg-white p-6 shadow-2xl shadow-violet-200/50 sm:p-8`}>
        <div className='flex items-start justify-between gap-4'>
          <div>
            {eyebrow && <p className='eyebrow'>{eyebrow}</p>}
            <h2 className='mt-2 text-2xl font-bold text-plum-950 sm:text-3xl'>{title}</h2>
          </div>
          <button type='button' onClick={onClose} className='rounded-full bg-violet-50 p-2 text-plum-700 transition hover:bg-violet-100' aria-label='Close'>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
