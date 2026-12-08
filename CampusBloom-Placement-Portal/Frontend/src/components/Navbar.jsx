import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { Flower } from './Blossom'
import { AUTH_EVENT, clearAuth, dashboardPath, getDisplayName, getStoredAuth } from '../utils/auth'

const links = [
  { to: '/', label: 'Home' },
  { to: '/companies', label: 'Companies' },
  { to: '/students', label: 'Students' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function Navbar() {
  const [auth, setAuth] = useState(getStoredAuth())
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const syncAuth = () => setAuth(getStoredAuth())
    window.addEventListener(AUTH_EVENT, syncAuth)
    window.addEventListener('storage', syncAuth)

    return () => {
      window.removeEventListener(AUTH_EVENT, syncAuth)
      window.removeEventListener('storage', syncAuth)
    }
  }, [])

  const closeMenu = () => setOpen(false)

  const handleLogout = () => {
    clearAuth()
    closeMenu()
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive ? 'bg-violet-100 text-violet-700' : 'text-plum-700 hover:bg-violet-50 hover:text-violet-600'
    }`

  return (
    <nav className='sticky top-0 z-40 border-b border-violet-100 bg-white/80 backdrop-blur-lg'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6'>
        <Link to='/' className='group flex items-center gap-2'>
          <Flower className='h-10 w-10 transition duration-500 group-hover:rotate-45' />
          <div className='leading-none'>
            <p className='font-script text-3xl font-bold text-violet-600'>CampusBloom</p>
            <p className='mt-1 text-[11px] font-medium uppercase tracking-[0.25em] text-plum-500'>Placement Portal</p>
          </div>
        </Link>

        <ul className='hidden items-center gap-1 lg:flex'>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className='hidden items-center gap-3 lg:flex'>
          {auth ? (
            <>
              <span className='hidden max-w-40 truncate text-sm font-medium text-plum-700 xl:block'>Hi, {getDisplayName(auth.user)} ♡</span>
              <Link to={dashboardPath(auth.role)} className='btn-soft px-4 py-2'>
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button type='button' onClick={handleLogout} className='btn-bloom px-4 py-2'>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to='/login' className='btn-soft px-5 py-2'>Login</Link>
              <Link to='/register' className='btn-bloom px-5 py-2'>Register</Link>
            </>
          )}
        </div>

        <button
          type='button'
          onClick={() => setOpen((value) => !value)}
          className='rounded-full bg-violet-50 p-2 text-violet-600 lg:hidden'
          aria-label='Toggle menu'
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className='border-t border-violet-100 bg-white px-4 pb-5 pt-3 lg:hidden'>
          <ul className='flex flex-col gap-1'>
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.to === '/'} onClick={closeMenu} className={({ isActive }) => `block ${linkClass({ isActive })}`}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className='mt-4 flex flex-wrap gap-3'>
            {auth ? (
              <>
                <Link to={dashboardPath(auth.role)} onClick={closeMenu} className='btn-soft flex-1'>Dashboard</Link>
                <button type='button' onClick={handleLogout} className='btn-bloom flex-1'>Logout</button>
              </>
            ) : (
              <>
                <Link to='/login' onClick={closeMenu} className='btn-soft flex-1'>Login</Link>
                <Link to='/register' onClick={closeMenu} className='btn-bloom flex-1'>Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
