import { Link } from 'react-router-dom'
import { Eye, Gem, Heart, Target } from 'lucide-react'
import HeroIllustration from '../components/HeroIllustration'
import { Flower } from '../components/Blossom'
import useStats from '../hooks/useStats'

const pillars = [
  { icon: Target, title: 'Our Mission', text: 'To help every student showcase their strengths, connect with recruiters and feel supported at every step of the placement journey.', tone: 'bg-violet-100 text-violet-600' },
  { icon: Eye, title: 'Our Vision', text: 'A campus where hiring is fair, fast and kind - every student finds the right role and every company finds the right talent.', tone: 'bg-indigo-100 text-indigo-600' },
  { icon: Gem, title: 'Our Values', list: ['Student-first design', 'Transparent process', 'Equal opportunity for all'], tone: 'bg-orange-100 text-orange-500' },
]

export default function About() {
  const stats = useStats()
  const numbers = [
    { value: stats?.students, title: 'Registered students', text: 'Students building their placement profiles on CampusBloom.' },
    { value: stats?.companies, title: 'Recruiting companies', text: 'Companies that have posted campus drives here.' },
    { value: stats?.openDrives, title: 'Open drives', text: 'Roles accepting applications right now.' },
  ]

  return (
    <div>
      <section className='relative overflow-hidden bg-gradient-to-br from-violet-50 via-white to-indigo-50 py-16 sm:py-24'>
        <div className='absolute -left-20 top-20 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl' />
        <div className='relative mx-auto max-w-7xl px-6 lg:flex lg:items-center lg:gap-16'>
          <div className='lg:w-1/2'>
            <p className='eyebrow'>About CampusBloom</p>
            <h1 className='mt-4 text-4xl font-bold leading-tight text-plum-950 sm:text-5xl'>
              Built to help students face campus hiring with <span className='script-accent text-5xl sm:text-6xl'>confidence</span>.
            </h1>
            <p className='mt-6 max-w-xl leading-8 text-plum-700'>
              CampusBloom is a student-centric placement platform that bridges the gap between academic talent and great recruiters. We make placement drives organised, transparent and rewarding for every student on campus.
            </p>

            <div className='mt-10 flex flex-col gap-4 sm:flex-row'>
              <Link to='/contact' className='btn-bloom px-8 py-4'>Get in Touch</Link>
              <Link to='/students' className='btn-soft px-8 py-4'>Explore Students</Link>
            </div>
          </div>

          <div className='mt-12 lg:mt-0 lg:w-1/2'>
            <div className='rounded-[36px] bg-white/70 p-4 shadow-2xl shadow-violet-200/50 ring-1 ring-violet-100'>
              <HeroIllustration className='w-full' />
            </div>
          </div>
        </div>
      </section>

      <section className='py-16 sm:py-20'>
        <div className='mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-3'>
          {pillars.map(({ icon: Icon, title, text, list, tone }) => (
            <div key={title} className='card-bloom p-8 sm:p-10'>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={22} /></div>
              <h2 className='mt-5 text-2xl font-bold text-plum-950'>{title}</h2>
              {text && <p className='mt-3 leading-7 text-plum-700'>{text}</p>}
              {list && (
                <ul className='mt-3 space-y-2 text-plum-700'>
                  {list.map((item) => <li key={item} className='flex items-center gap-2'><Heart size={14} className='fill-violet-300 text-violet-300' /> {item}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className='relative overflow-hidden bg-plum-950 py-16 text-white sm:py-20'>
        <Flower className='absolute -right-16 top-6 h-56 w-56 opacity-10 animate-spin-slow' />
        <div className='relative mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-3'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.3em] text-violet-300'>Why choose us</p>
            <h2 className='mt-4 text-3xl font-bold sm:text-4xl'>A gentle, reliable placement partner.</h2>
          </div>
          <div className='rounded-3xl bg-white/10 p-8 ring-1 ring-white/10'>
            <h3 className='text-xl font-semibold text-violet-200'>Dedicated student support</h3>
            <p className='mt-3 leading-7 text-violet-50/80'>Resume reviews, mock interviews and one-on-one guidance designed around campus hiring.</p>
          </div>
          <div className='rounded-3xl bg-white/10 p-8 ring-1 ring-white/10'>
            <h3 className='text-xl font-semibold text-violet-200'>Recruiter-ready profiles</h3>
            <p className='mt-3 leading-7 text-violet-50/80'>Students highlight skills, projects and achievements in one polished dashboard recruiters love.</p>
          </div>
        </div>
      </section>

      <section className='py-16 sm:py-20'>
        <div className='mx-auto grid max-w-7xl gap-6 px-6 lg:grid-cols-3'>
          {numbers.map((item) => (
            <article key={item.title} className='card-bloom p-8'>
              <p className='font-script text-5xl font-bold text-violet-600'>{item.value ?? '—'}</p>
              <h3 className='mt-2 text-xl font-semibold text-plum-950'>{item.title}</h3>
              <p className='mt-2 leading-7 text-plum-700'>{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
