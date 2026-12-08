import { useState } from 'react'
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import Alert from '../components/Alert'
import { apiRequest } from '../services/api'
import { Flower } from '../components/Blossom'

const contactInfo = [
  { icon: Mail, label: 'Email', value: 'placements@campusbloom.in' },
  { icon: Phone, label: 'Phone', value: '+91 90000 12345' },
  { icon: MapPin, label: 'Address', value: 'Training & Placement Cell, Bengaluru, India' },
  { icon: Clock, label: 'Office hours', value: 'Mon - Sat, 9:30 AM to 5:30 PM' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'Placement support', message: '' })
  const [status, setStatus] = useState(null)
  const [sending, setSending] = useState(false)

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSending(true)
    setStatus(null)
    try {
      const data = await apiRequest('/contact', { method: 'POST', body: JSON.stringify(form) })
      setStatus({ type: 'success', message: data.message })
      setForm({ name: '', email: '', subject: 'Placement support', message: '' })
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className='bg-gradient-to-b from-violet-50 to-blush py-14 sm:py-20'>
      <div className='mx-auto max-w-7xl px-6'>
        <div className='grid gap-8 lg:grid-cols-[0.9fr_1.1fr]'>
          <div className='relative overflow-hidden rounded-[32px] bg-gradient-to-br from-violet-500 via-indigo-400 to-purple-400 p-8 text-white shadow-2xl shadow-violet-300/40 sm:p-10'>
            <Flower className='absolute -bottom-10 -right-10 h-44 w-44 opacity-25' petal='#fff' center='#fde68a' />
            <p className='text-xs font-semibold uppercase tracking-[0.3em] text-violet-100'>Contact Us</p>
            <h1 className='mt-4 text-4xl font-bold'>We're here to help you shine ✨</h1>
            <p className='mt-5 leading-8 text-violet-50'>
              Reach out for placement support, company partnerships, or to report an issue with the portal.
            </p>

            <div className='relative mt-10 space-y-5'>
              {contactInfo.map(({ icon: Icon, label, value }) => (
                <div key={label} className='flex items-start gap-4'>
                  <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20'><Icon size={20} /></div>
                  <div>
                    <p className='text-sm font-semibold text-violet-100'>{label}</p>
                    <p className='font-medium'>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className='card-bloom p-8 sm:p-10'>
            <h2 className='text-3xl font-bold text-plum-950'>Send a message</h2>
            <p className='mt-2 text-plum-700'>We usually reply within a day ♡</p>

            <form onSubmit={handleSubmit} className='mt-8 grid gap-5 sm:grid-cols-2'>
              <label className='block text-sm font-medium text-plum-700'>
                Full name
                <input type='text' value={form.name} onChange={update('name')} required placeholder='Your name' className='input-bloom' />
              </label>
              <label className='block text-sm font-medium text-plum-700'>
                Email
                <input type='email' value={form.email} onChange={update('email')} required placeholder='you@college.edu' className='input-bloom' />
              </label>
              <label className='block text-sm font-medium text-plum-700 sm:col-span-2'>
                Subject
                <select value={form.subject} onChange={update('subject')} className='input-bloom'>
                  <option>Placement support</option>
                  <option>Company partnership</option>
                  <option>Report a problem</option>
                  <option>Something else</option>
                </select>
              </label>
              <label className='block text-sm font-medium text-plum-700 sm:col-span-2'>
                Message
                <textarea value={form.message} onChange={update('message')} required minLength={10} maxLength={2000} rows={5} placeholder='How can we help?' className='input-bloom resize-none' />
              </label>
              <div className='sm:col-span-2'>
                <button type='submit' disabled={sending} className='btn-bloom px-8 py-4'>
                  <Send size={18} /> {sending ? 'Sending…' : 'Send Message'}
                </button>
              </div>
            </form>

            <Alert status={status} className='mt-6' />
          </div>
        </div>
      </div>
    </div>
  )
}
