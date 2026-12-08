import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarHeart, HeartHandshake, MessagesSquare, ShieldCheck, UserRoundPen, Send, PartyPopper } from 'lucide-react'
import CompanyCard from '../components/CompanyCard'
import StudentCard from '../components/StudentCard'
import HeroIllustration from '../components/HeroIllustration'
import { Flower, Sparkle } from '../components/Blossom'
import useStats from '../hooks/useStats'
import { apiRequest } from '../services/api'

const features = [
  { icon: HeartHandshake, title: 'Profile Matching', text: 'Match students to roles based on skills, course and campus eligibility.', tone: 'bg-violet-100 text-violet-600' },
  { icon: MessagesSquare, title: 'Interview Prep', text: 'Track documents, practise mock interviews and walk into every round confident.', tone: 'bg-indigo-100 text-indigo-600' },
  { icon: CalendarHeart, title: 'Drive Calendar', text: 'See upcoming company drives, roles, packages and locations at a glance.', tone: 'bg-indigo-100 text-indigo-500' },
  { icon: ShieldCheck, title: 'Secure Access', text: 'Email OTP verification and encrypted passwords keep every account safe.', tone: 'bg-orange-100 text-orange-500' },
]

const steps = [
  { icon: UserRoundPen, title: 'Create your profile', text: 'Sign up with your college email and add your course and skills.' },
  { icon: Send, title: 'Explore drives', text: 'Browse companies hiring on campus and pick roles you love.' },
  { icon: PartyPopper, title: 'Get placed', text: 'Prepare, interview and celebrate your offer letter!' },
]

export default function Home() {
  const stats = useStats()
  const [drives, setDrives] = useState([])
  const [students, setStudents] = useState([])

  useEffect(() => {
    apiRequest('/company')
      .then((data) => setDrives((data.companies || []).filter((drive) => drive.status !== 'Closed')))
      .catch(() => {})
    apiRequest('/student')
      .then((data) => setStudents(Array.isArray(data.student) ? data.student : []))
      .catch(() => {})
  }, [])

  const latestDrive = drives[0]
  const statTiles = [
    { label: 'Registered students', value: stats ? stats.students : '—' },
    { label: 'Recruiting companies', value: stats ? stats.companies : '—' },
    { label: 'Highest package', value: stats?.highestPackage ? `${stats.highestPackage} LPA` : '—' },
  ]

  return (
    <>
      {/* hero */}
      <section className='relative overflow-hidden bg-gradient-to-br from-violet-100 via-indigo-50 to-indigo-100'>
        <div className='absolute -right-24 top-10 h-80 w-80 rounded-full bg-violet-300/40 blur-3xl' />
        <div className='absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl' />
        <Flower className='absolute left-[46%] top-10 hidden h-10 w-10 animate-float opacity-70 lg:block' petal='#a5b4fc' />
        <Sparkle className='absolute right-[8%] bottom-16 h-6 w-6 animate-twinkle' color='#c084fc' />

        <div className='relative mx-auto flex max-w-7xl flex-col gap-12 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-20'>
          <div className='lg:w-6/12'>
            <span className='inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-violet-600 shadow-sm ring-1 ring-violet-200'>
              ✿ Campus hiring, made lovely
            </span>
            <h1 className='mt-7 text-4xl font-extrabold leading-tight text-plum-950 sm:text-5xl lg:text-6xl'>
              Bloom into your <span className='script-accent text-5xl sm:text-6xl lg:text-7xl'>dream</span> career.
            </h1>
            <p className='mt-6 max-w-xl text-base leading-8 text-plum-700 sm:text-lg'>
              CampusBloom brings students, recruiters and the placement cell together - build your profile, explore campus drives and land the offer you deserve.
            </p>

            <div className='mt-9 flex flex-col gap-4 sm:flex-row'>
              <Link to='/register' className='btn-bloom px-8 py-4 text-base'>
                Create Profile <ArrowRight size={18} />
              </Link>
              <Link to='/companies' className='btn-soft px-8 py-4 text-base'>
                Explore Drives
              </Link>
            </div>

            <div className='mt-12 grid grid-cols-3 gap-3 sm:gap-4'>
              {statTiles.map((stat) => (
                <div key={stat.label} className='rounded-3xl bg-white/70 p-4 text-center shadow-sm ring-1 ring-violet-100 backdrop-blur sm:p-6 sm:text-left'>
                  <p className='text-2xl font-bold text-violet-600 sm:text-3xl'>{stat.value}</p>
                  <p className='mt-1 text-xs text-plum-700 sm:text-sm'>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className='relative lg:w-6/12'>
            <HeroIllustration className='mx-auto w-full max-w-xl drop-shadow-sm' />
            {latestDrive && (
              <Link to='/companies' className='absolute -bottom-4 left-2 rounded-3xl bg-white p-4 shadow-xl shadow-violet-200/60 ring-1 ring-violet-100 transition hover:-translate-y-0.5 sm:left-8 sm:p-5'>
                <p className='text-xs font-medium text-plum-500 sm:text-sm'>Latest campus drive 🌷</p>
                <p className='mt-1 text-sm font-semibold text-plum-950 sm:text-base'>{latestDrive.companyName} · {latestDrive.role}</p>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* what we do */}
      <section className='py-16 sm:py-20'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6'>
          <div className='grid gap-10 lg:grid-cols-2 lg:items-center'>
            <div>
              <p className='eyebrow'><Sparkle className='h-3 w-3' /> What we do</p>
              <h2 className='mt-4 text-3xl font-bold text-plum-950 sm:text-4xl'>
                One cosy place for students <span className='script-accent text-4xl sm:text-5xl'>&amp;</span> recruiters.
              </h2>
              <p className='mt-6 leading-8 text-plum-700'>
                From resume building to interview day, CampusBloom keeps every part of placements in one student-first dashboard - so campus hiring stays quick, fair and transparent.
              </p>
            </div>

            <div className='grid gap-5 sm:grid-cols-2'>
              {features.map(({ icon: Icon, title, text, tone }) => (
                <div key={title} className='card-bloom p-7 transition hover:-translate-y-1'>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                    <Icon size={22} />
                  </div>
                  <h3 className='mt-4 text-lg font-semibold text-plum-950'>{title}</h3>
                  <p className='mt-2 text-sm leading-6 text-plum-700/80'>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className='bg-gradient-to-r from-violet-50 via-white to-indigo-50 py-16 sm:py-20'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6'>
          <div className='text-center'>
            <p className='eyebrow justify-center'>How it works</p>
            <h2 className='mt-4 text-3xl font-bold text-plum-950 sm:text-4xl'>Three little steps to your offer</h2>
          </div>
          <div className='mt-12 grid gap-6 md:grid-cols-3'>
            {steps.map(({ icon: Icon, title, text }, index) => (
              <div key={title} className='relative rounded-[28px] bg-white p-8 text-center shadow-lg shadow-violet-100/60 ring-1 ring-violet-100'>
                <span className='absolute left-6 top-5 font-script text-4xl font-bold text-violet-200'>0{index + 1}</span>
                <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-300 text-white shadow-lg shadow-violet-200'>
                  <Icon size={26} />
                </div>
                <h3 className='mt-5 text-lg font-semibold text-plum-950'>{title}</h3>
                <p className='mt-2 text-sm leading-6 text-plum-700/80'>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* companies */}
      <section className='py-16 sm:py-20'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6'>
          <div className='flex flex-col gap-6 md:flex-row md:items-end md:justify-between'>
            <div>
              <p className='eyebrow'>Recruiters</p>
              <h2 className='mt-3 text-3xl font-bold text-plum-950'>Hiring right now</h2>
              <p className='mt-3 text-plum-700'>The newest open drives posted by recruiters.</p>
            </div>
            <Link to='/companies' className='btn-soft'>
              View all companies <ArrowRight size={16} />
            </Link>
          </div>

          {drives.length === 0 && (
            <p className='mt-10 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>No open drives right now - new ones show up here as soon as recruiters post them.</p>
          )}

          <div className='mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3'>
            {drives.slice(0, 3).map((company) => (
              <CompanyCard
                key={company._id}
                name={company.companyName}
                role={company.role}
                salaryPackage={company.salaryPackage}
                location={company.location}
                about={company.about}
                perks={company.perks}
              />
            ))}
          </div>
        </div>
      </section>

      {/* newest students */}
      {students.length > 0 && (
        <section className='bg-violet-50/70 py-16 sm:py-20'>
          <div className='mx-auto max-w-7xl px-4 sm:px-6'>
            <div className='text-center'>
              <p className='eyebrow justify-center'>Student community</p>
              <h2 className='mt-4 text-3xl font-bold text-plum-950 sm:text-4xl'>
                Meet our <span className='script-accent text-4xl sm:text-5xl'>newest</span> students
              </h2>
            </div>

            <div className='mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3'>
              {students.slice(0, 3).map((student) => (
                <StudentCard
                  key={student._id}
                  student={{ ...student, image: student.profilePicture, college: student.college || 'College not added' }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* call to action */}
      <section className='px-4 py-16 sm:px-6'>
        <div className='relative mx-auto max-w-5xl overflow-hidden rounded-[36px] bg-gradient-to-r from-violet-500 via-indigo-400 to-purple-400 px-8 py-12 text-center text-white shadow-2xl shadow-violet-300/50 sm:px-12'>
          <Flower className='absolute -left-6 -top-6 h-28 w-28 opacity-30' petal='#fff' center='#fde68a' />
          <Flower className='absolute -bottom-8 -right-4 h-32 w-32 opacity-30' petal='#fff' center='#fde68a' />
          <h2 className='relative text-3xl font-bold sm:text-4xl'>Ready to bloom? 🌸</h2>
          <p className='relative mx-auto mt-4 max-w-xl text-violet-50'>Create your free profile in two minutes and never miss a campus drive again.</p>
          <div className='relative mt-8 flex flex-col justify-center gap-4 sm:flex-row'>
            <Link to='/register' className='inline-flex items-center justify-center rounded-full bg-white px-8 py-3 font-semibold text-violet-600 shadow-lg transition hover:-translate-y-0.5'>I'm a student</Link>
            <Link to='/login?role=company&mode=register' className='inline-flex items-center justify-center rounded-full border-2 border-white/70 px-8 py-3 font-semibold text-white transition hover:bg-white/10'>I'm a recruiter</Link>
          </div>
        </div>
      </section>
    </>
  )
}
