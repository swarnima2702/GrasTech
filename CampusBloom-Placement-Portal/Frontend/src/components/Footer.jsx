import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Flower, Heart } from './Blossom'

export default function Footer() {
  return (
    <footer className='relative mt-16 overflow-hidden bg-plum-950 text-violet-100'>
      <Flower className='absolute -right-10 -top-10 h-48 w-48 opacity-10 animate-spin-slow' petal='#c4b5fd' center='#ddd6fe' />
      <Flower className='absolute -bottom-12 left-10 h-32 w-32 opacity-10' petal='#a5b4fc' center='#ddd6fe' />

      <div className='relative mx-auto max-w-7xl px-6 py-14'>
        <div className='grid gap-10 md:grid-cols-3'>
          <div>
            <div className='flex items-center gap-2'>
              <Flower className='h-9 w-9' />
              <h2 className='font-script text-3xl font-bold text-white'>CampusBloom</h2>
            </div>
            <p className='mt-4 leading-7 text-violet-100/70'>
              Helping every student blossom into a confident professional - by connecting campus talent with recruiters who care.
            </p>
          </div>

          <div>
            <h3 className='mb-4 text-lg font-semibold text-white'>Quick Links</h3>
            <ul className='space-y-3 text-violet-100/70'>
              {[
                ['/', 'Home'],
                ['/companies', 'Companies'],
                ['/students', 'Students'],
                ['/about', 'About'],
                ['/contact', 'Contact'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className='transition hover:text-violet-300'>✿ {label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className='mb-4 text-lg font-semibold text-white'>Contact Us</h3>
            <p className='flex items-center gap-3 text-violet-100/70'><Mail size={16} className='text-violet-300' /> placements@campusbloom.in</p>
            <p className='mt-3 flex items-center gap-3 text-violet-100/70'><Phone size={16} className='text-violet-300' /> +91 90000 12345</p>
            <p className='mt-3 flex items-center gap-3 text-violet-100/70'><MapPin size={16} className='text-violet-300' /> Bengaluru, India</p>
          </div>
        </div>

        <div className='mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-violet-100/50 sm:flex-row'>
          <p>© {new Date().getFullYear()} CampusBloom Placement Portal. All rights reserved.</p>
          <p className='flex items-center gap-1'>Made with <Heart className='h-4 w-4' /> using the MERN stack</p>
        </div>
      </div>
    </footer>
  )
}
