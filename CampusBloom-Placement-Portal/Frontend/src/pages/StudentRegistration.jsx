import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import FormField from '../components/FormField'
import Alert from '../components/Alert'
import { Flower } from '../components/Blossom'
import { apiRequest } from '../services/api'
import { dashboardPath, getStoredAuth, saveAuth } from '../utils/auth'
import { PASSWORD_HINT, isStrongPassword, isValidEmail, isValidOtp } from '../utils/validation'

const emptyForm = { name: '', email: '', course: '', skills: '', password: '', confirmPassword: '', otp: '' }

export default function StudentRegistration() {
  const [alreadyLoggedIn] = useState(() => getStoredAuth())
  const [form, setForm] = useState(emptyForm)
  const [otpSent, setOtpSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  if (alreadyLoggedIn) return <Navigate to={dashboardPath(alreadyLoggedIn.role)} replace />

  const set = (field) => (value) => setForm((current) => ({ ...current, [field]: value }))

  const validate = () => {
    if (!form.name.trim()) return 'Please enter your full name.'
    if (!isValidEmail(form.email)) return 'Please enter a valid email address.'
    if (!form.course.trim()) return 'Please enter your course.'
    if (!form.skills.trim()) return 'Please add at least one skill.'
    if (!isStrongPassword(form.password)) return `Password needs ${PASSWORD_HINT}`
    if (form.password !== form.confirmPassword) return 'Passwords do not match.'
    return null
  }

  const sendOtp = async () => {
    const response = await apiRequest('/student/otp/request', {
      method: 'POST',
      body: JSON.stringify({ email: form.email, role: 'student', purpose: 'signup' }),
    })
    setOtpSent(true)
    setCooldown(60)
    setStatus({ type: 'success', message: response.message })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!otpSent) {
      const error = validate()
      if (error) return setStatus({ type: 'error', message: error })
    } else if (!isValidOtp(form.otp)) {
      return setStatus({ type: 'error', message: 'Please enter the 6-digit OTP.' })
    }

    setLoading(true)
    try {
      if (!otpSent) {
        await sendOtp()
      } else {
        const response = await apiRequest('/student/otp/verify', {
          method: 'POST',
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            course: form.course,
            skills: form.skills,
            password: form.password,
            otp: form.otp.trim(),
            role: 'student',
            purpose: 'signup',
          }),
        })
        saveAuth({ token: response.token, user: response.user, role: 'student' })
        navigate('/dashboard/student')
      }
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setLoading(true)
    try {
      await sendOtp()
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    } finally {
      setLoading(false)
    }
  }

  const step = otpSent ? 2 : 1

  return (
    <div className='relative overflow-hidden bg-gradient-to-br from-violet-50 via-blush to-indigo-50 py-12 sm:py-20'>
      <Flower className='absolute -left-10 top-24 hidden h-32 w-32 animate-float-slow opacity-40 md:block' />
      <Flower className='absolute -right-8 bottom-20 hidden h-24 w-24 animate-float opacity-40 md:block' petal='#a5b4fc' />

      <div className='relative mx-auto max-w-3xl px-4 sm:px-6'>
        <div className='card-bloom p-6 sm:p-10'>
          <p className='eyebrow'>Student Registration</p>
          <h1 className='mt-3 text-3xl font-bold text-plum-950 sm:text-4xl'>
            {otpSent ? 'Verify your email 💌' : <>Create your <span className='script-accent text-4xl sm:text-5xl'>placement</span> profile</>}
          </h1>

          {/* steps */}
          <div className='mt-7 flex items-center gap-3 text-sm font-semibold'>
            {['Your details', 'Verify email'].map((label, index) => {
              const number = index + 1
              const done = step > number
              const active = step === number
              return (
                <div key={label} className='flex flex-1 items-center gap-3'>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done || active ? 'bg-gradient-to-br from-violet-600 to-indigo-500 text-white' : 'bg-violet-50 text-plum-300'}`}>
                    {done ? <Check size={16} /> : number}
                  </span>
                  <span className={active || done ? 'text-plum-900' : 'text-plum-300'}>{label}</span>
                  {index === 0 && <span className={`h-0.5 flex-1 rounded-full ${done ? 'bg-violet-400' : 'bg-violet-100'}`} />}
                </div>
              )
            })}
          </div>

          <form onSubmit={handleSubmit} noValidate className='mt-8 grid gap-5 sm:grid-cols-2'>
            {!otpSent ? (
              <>
                <FormField label='Full name' value={form.name} onChange={set('name')} placeholder='Ananya Sharma' className='sm:col-span-2' />
                <FormField label='Email address' type='email' value={form.email} onChange={set('email')} placeholder='you@college.edu' className='sm:col-span-2' autoComplete='email' />
                <FormField label='Course' value={form.course} onChange={set('course')} placeholder='B.Tech CSE' />
                <FormField label='Skills' value={form.skills} onChange={set('skills')} placeholder='React, Node.js, SQL' help='Separate skills with commas' />
                <FormField label='Password' type='password' value={form.password} onChange={set('password')} help={PASSWORD_HINT} autoComplete='new-password' />
                <FormField label='Confirm password' type='password' value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete='new-password' />
              </>
            ) : (
              <div className='sm:col-span-2'>
                <p className='rounded-2xl bg-violet-50 px-5 py-4 text-sm text-plum-700'>
                  We sent a 6-digit code to <span className='font-semibold text-violet-600'>{form.email}</span>. It expires in 5 minutes.
                </p>
                <FormField label='Email OTP' value={form.otp} onChange={(value) => set('otp')(value.replace(/\D/g, ''))} inputMode='numeric' maxLength={6} placeholder='● ● ● ● ● ●' autoComplete='one-time-code' className='mt-5' />
                <div className='mt-4 flex flex-wrap items-center justify-between gap-3 text-sm'>
                  <button type='button' onClick={() => { setOtpSent(false); setStatus(null) }} className='font-semibold text-plum-500 hover:underline'>← Edit details</button>
                  <button type='button' disabled={cooldown > 0 || loading} onClick={handleResend} className='font-semibold text-violet-600 hover:underline disabled:text-plum-300 disabled:no-underline'>
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </div>
            )}

            <button disabled={loading} className='btn-bloom w-full py-4 text-base sm:col-span-2'>
              {loading ? 'Please wait…' : otpSent ? 'Verify OTP & register' : 'Send verification OTP'}
            </button>
          </form>

          <Alert status={status} className='mt-6' />

          <p className='mt-7 text-center text-sm text-plum-700'>
            Already have an account? <Link to='/login' className='font-semibold text-violet-600 hover:underline'>Log in</Link>
            <span className='mx-2 text-violet-200'>|</span>
            Hiring? <Link to='/login?role=company&mode=register' className='font-semibold text-violet-600 hover:underline'>Register as recruiter</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
