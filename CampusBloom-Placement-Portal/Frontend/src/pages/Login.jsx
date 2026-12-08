import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { BadgeCheck, Building2, GraduationCap, KeyRound, MailCheck, ShieldCheck } from 'lucide-react'
import FormField from '../components/FormField'
import Alert from '../components/Alert'
import { Flower, Sparkle } from '../components/Blossom'
import { apiRequest } from '../services/api'
import { dashboardPath, getStoredAuth, saveAuth } from '../utils/auth'
import { PASSWORD_HINT, isStrongPassword, isValidEmail, isValidOtp } from '../utils/validation'

const perks = {
  student: ['Build one profile for every drive', 'Track applications in your dashboard', 'Get notified about new companies'],
  company: ['Post campus drives in seconds', 'Discover skilled, verified students', 'Manage openings from one dashboard'],
}

export default function Login() {
  const [params] = useSearchParams()
  const [alreadyLoggedIn] = useState(() => getStoredAuth())
  const [role, setRole] = useState(params.get('role') === 'company' ? 'company' : 'student')
  const [mode, setMode] = useState(['register', 'reset'].includes(params.get('mode')) ? params.get('mode') : 'login')
  const [form, setForm] = useState({ name: '', course: '', skills: '', email: '', password: '', confirmPassword: '', otp: '' })
  const [otpSent, setOtpSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // resend timer
  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  if (alreadyLoggedIn) return <Navigate to={dashboardPath(alreadyLoggedIn.role)} replace />

  const set = (field) => (value) => setForm((current) => ({ ...current, [field]: value }))
  const endpoint = (path) => `/${role}${path}`
  const isRegister = mode === 'register'
  const isReset = mode === 'reset'

  const resetFlow = () => {
    setOtpSent(false)
    setCooldown(0)
    setStatus(null)
    setForm((current) => ({ ...current, otp: '', password: '', confirmPassword: '' }))
  }

  const switchRole = (nextRole) => {
    setRole(nextRole)
    resetFlow()
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    resetFlow()
  }

  const finishLogin = (response) => {
    saveAuth({ token: response.token, user: response.user, role })
    navigate(dashboardPath(role))
  }

  const validate = () => {
    if (!isValidEmail(form.email)) return 'Please enter a valid email address.'
    if (isRegister && !otpSent) {
      if (!form.name.trim()) return role === 'student' ? 'Please enter your full name.' : 'Please enter your company name.'
      if (role === 'student' && (!form.course.trim() || !form.skills.trim())) return 'Please add your course and skills.'
    }
    const needsPassword = (isRegister && !otpSent) || (isReset && otpSent)
    if (needsPassword) {
      if (!isStrongPassword(form.password)) return `Password needs ${PASSWORD_HINT}`
      if (form.password !== form.confirmPassword) return 'Passwords do not match.'
    }
    if (otpSent && !isValidOtp(form.otp)) return 'Please enter the 6-digit OTP.'
    return null
  }

  const requestOtp = async () => {
    const response = await apiRequest(endpoint('/otp/request'), {
      method: 'POST',
      body: JSON.stringify({ email: form.email, role, purpose: isReset ? 'password-reset' : 'signup' }),
    })
    setOtpSent(true)
    setCooldown(60)
    setStatus({ type: 'success', message: response.message })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const error = validate()
    if (error) return setStatus({ type: 'error', message: error })

    setLoading(true)
    setStatus(null)
    try {
      if (mode === 'login') {
        const response = await apiRequest(endpoint('/login'), {
          method: 'POST',
          body: JSON.stringify({ email: form.email, password: form.password, role }),
        })
        return finishLogin(response)
      }

      if (!otpSent) return await requestOtp()

      const response = await apiRequest(endpoint('/otp/verify'), {
        method: 'POST',
        body: JSON.stringify({
          email: form.email,
          otp: form.otp.trim(),
          password: form.password,
          role,
          purpose: isReset ? 'password-reset' : 'signup',
          name: role === 'student' ? form.name : undefined,
          course: role === 'student' ? form.course : undefined,
          skills: role === 'student' ? form.skills : undefined,
          companyName: role === 'company' ? form.name : undefined,
        }),
      })
      finishLogin(response)
    } catch (err) {
      setStatus({ type: 'error', message: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setLoading(true)
    try {
      await requestOtp()
    } catch (err) {
      setStatus({ type: 'error', message: err.message })
    } finally {
      setLoading(false)
    }
  }

  const title = mode === 'login' ? 'Welcome back' : isReset ? 'Reset your password' : 'Create your account'
  const subtitle = otpSent
    ? `Enter the 6-digit code sent to ${form.email}.`
    : mode === 'login'
      ? 'Log in to continue your placement journey.'
      : isReset
        ? "We'll email you a one-time code to set a new password."
        : 'Verify your email with a quick OTP and you are in!'
  const action = mode === 'login' ? 'Log in' : otpSent ? (isReset ? 'Reset password' : 'Verify & create account') : 'Send OTP'

  return (
    <div className='bg-gradient-to-br from-violet-50 via-blush to-indigo-50 py-12 sm:py-20'>
      <div className='mx-auto grid max-w-6xl items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]'>
        <div className='card-bloom p-6 sm:p-10'>
          <div className='grid grid-cols-2 gap-2 rounded-full bg-violet-50 p-1.5 ring-1 ring-violet-100'>
            {[
              ['student', 'Student', GraduationCap],
              ['company', 'Recruiter', Building2],
            ].map(([value, label, Icon]) => (
              <button
                key={value}
                type='button'
                onClick={() => switchRole(value)}
                className={`flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                  role === value ? 'bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-md shadow-violet-200' : 'text-plum-700 hover:text-violet-600'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          <p className='eyebrow mt-8'><Sparkle className='h-3 w-3' /> {role === 'student' ? 'Student' : 'Recruiter'} access</p>
          <h1 className='mt-3 text-3xl font-bold text-plum-950 sm:text-4xl'>{title}</h1>
          <p className='mt-3 text-plum-700'>{subtitle}</p>

          {!isReset && !otpSent && (
            <div className='mt-7 grid grid-cols-2 gap-2 rounded-full bg-plum-50 p-1'>
              {['login', 'register'].map((item) => (
                <button
                  key={item}
                  type='button'
                  onClick={() => switchMode(item)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === item ? 'bg-white text-violet-600 shadow' : 'text-plum-500'}`}
                >
                  {item === 'login' ? 'Login' : 'Register'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className='mt-7 space-y-5'>
            {!otpSent && (
              <>
                {isRegister && (
                  <>
                    <FormField label={role === 'student' ? 'Full name' : 'Company name'} value={form.name} onChange={set('name')} placeholder={role === 'student' ? 'Ananya Sharma' : 'PinkPixel Labs'} />
                    {role === 'student' && (
                      <div className='grid gap-5 sm:grid-cols-2'>
                        <FormField label='Course' value={form.course} onChange={set('course')} placeholder='B.Tech CSE' />
                        <FormField label='Skills' value={form.skills} onChange={set('skills')} placeholder='React, Node.js, SQL' />
                      </div>
                    )}
                  </>
                )}
                <FormField label='Email address' type='email' value={form.email} onChange={set('email')} placeholder='you@college.edu' autoComplete='email' />
                {!isReset && (
                  <FormField
                    label='Password'
                    type='password'
                    value={form.password}
                    onChange={set('password')}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    help={isRegister ? PASSWORD_HINT : undefined}
                  />
                )}
                {isRegister && <FormField label='Confirm password' type='password' value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete='new-password' />}
              </>
            )}

            {otpSent && (
              <>
                <FormField label='Email OTP' value={form.otp} onChange={(value) => set('otp')(value.replace(/\D/g, ''))} inputMode='numeric' maxLength={6} placeholder='● ● ● ● ● ●' autoComplete='one-time-code' />
                {isReset && (
                  <>
                    <FormField label='New password' type='password' value={form.password} onChange={set('password')} help={PASSWORD_HINT} autoComplete='new-password' />
                    <FormField label='Confirm new password' type='password' value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete='new-password' />
                  </>
                )}
                <div className='flex flex-wrap items-center justify-between gap-3 text-sm'>
                  <button type='button' onClick={resetFlow} className='font-semibold text-plum-500 underline-offset-4 hover:underline'>
                    ← Change details
                  </button>
                  <button type='button' disabled={cooldown > 0 || loading} onClick={handleResend} className='font-semibold text-violet-600 underline-offset-4 hover:underline disabled:text-plum-300 disabled:no-underline'>
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </>
            )}

            <button disabled={loading} className='btn-bloom w-full py-4 text-base'>
              {loading ? 'Please wait…' : action}
            </button>
          </form>

          <Alert status={status} className='mt-6' />

          <div className='mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm'>
            {mode === 'login' ? (
              <>
                <button type='button' onClick={() => switchMode('reset')} className='font-semibold text-violet-600 hover:underline'>Forgot password?</button>
                <button type='button' onClick={() => switchMode('register')} className='font-semibold text-plum-700 hover:underline'>New here? Create an account</button>
              </>
            ) : (
              <button type='button' onClick={() => switchMode('login')} className='font-semibold text-violet-600 hover:underline'>← Back to login</button>
            )}
          </div>
        </div>

        <aside className='relative hidden overflow-hidden rounded-[32px] bg-gradient-to-br from-violet-500 via-indigo-400 to-purple-500 p-10 text-white shadow-2xl shadow-violet-300/40 lg:block'>
          <Flower className='absolute -right-12 -top-12 h-48 w-48 animate-spin-slow opacity-25' petal='#fff' center='#fde68a' />
          <Flower className='absolute -bottom-10 -left-8 h-36 w-36 opacity-20' petal='#fff' center='#fde68a' />
          <Sparkle className='absolute right-10 top-1/2 h-6 w-6 animate-twinkle' color='#fff' />

          <div className='relative flex h-full flex-col'>
            <p className='text-xs font-semibold uppercase tracking-[0.3em] text-violet-100'>Secure access</p>
            <h2 className='mt-4 text-3xl font-bold leading-snug'>Email verification keeps every account safe 🔐</h2>
            <p className='mt-4 leading-7 text-violet-50'>
              New accounts and password resets need a short-lived email OTP. Passwords are encrypted and never stored in your browser.
            </p>

            <div className='mt-8 space-y-4'>
              {[
                [MailCheck, 'OTP valid for 5 minutes'],
                [ShieldCheck, 'Passwords hashed with bcrypt'],
                [KeyRound, 'JWT-secured sessions'],
              ].map(([Icon, text]) => (
                <div key={text} className='flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 backdrop-blur'>
                  <Icon size={18} /> <span className='text-sm font-medium'>{text}</span>
                </div>
              ))}
            </div>

            <div className='mt-auto pt-10'>
              <div className='rounded-3xl bg-white p-6 text-plum-900 shadow-xl'>
                <p className='font-script text-2xl font-bold text-violet-600'>{role === 'student' ? 'For students' : 'For recruiters'}</p>
                <ul className='mt-3 space-y-2 text-sm'>
                  {perks[role].map((perk) => (
                    <li key={perk} className='flex items-center gap-2'><BadgeCheck size={16} className='text-violet-600' /> {perk}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
