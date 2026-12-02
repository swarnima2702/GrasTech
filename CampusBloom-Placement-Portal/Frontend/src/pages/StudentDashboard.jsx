import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, BookOpen, Briefcase, CalendarDays, Download, FileCheck2, PencilLine, Send, Sparkles } from 'lucide-react'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { Panel, ProgressBar, StatCard, StatusBadge, Tabs } from '../components/DashboardBits'
import { featuredCompanies } from '../data/showcase'
import { apiRequest } from '../services/api'
import { getStoredAuth, updateStoredUser } from '../utils/auth'
import { downloadTextFile, splitSkills } from '../utils/format'

const mockApplications = [
  { id: 1, company: 'Microsoft', role: 'Frontend Developer', status: 'Selected', daysAgo: 3 },
  { id: 2, company: 'Adobe', role: 'UI Engineer', status: 'Interview', daysAgo: 5 },
  { id: 3, company: 'Nykaa', role: 'Full Stack Developer', status: 'In review', daysAgo: 8 },
  { id: 4, company: 'Deloitte', role: 'Business Analyst', status: 'Not selected', daysAgo: 12 },
]

const upcomingEvents = [
  { date: '12 Dec', title: 'Microsoft - Technical Interview', time: '10:30 AM' },
  { date: '15 Dec', title: 'Resume review with Placement Cell', time: '2:00 PM' },
  { date: '18 Dec', title: 'Adobe - Design Challenge', time: '11:00 AM' },
]

const improvementAreas = [
  { area: 'Technical Skills', score: 80 },
  { area: 'Communication', score: 88 },
  { area: 'Problem Solving', score: 74 },
  { area: 'Aptitude', score: 69 },
]

const TABS = ['overview', 'applications', 'education', 'skills']

function buildProfile(user = {}) {
  return {
    name: user.name || 'Student',
    email: user.email || '',
    course: user.course && user.course !== 'Not provided' ? user.course : '',
    college: user.college || '',
    location: user.location || '',
    headline: user.headline || '',
    skills: user.skills && user.skills !== 'Not provided' ? user.skills : '',
    summary: user.summary || '',
  }
}

export default function StudentDashboard() {
  const [profile, setProfile] = useState(() => buildProfile(getStoredAuth()?.user))
  const [draft, setDraft] = useState(profile)
  const [activeTab, setActiveTab] = useState('overview')
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [drives, setDrives] = useState(featuredCompanies)

  // refresh profile from the server + load drives for recommendations
  useEffect(() => {
    apiRequest('/student/me')
      .then((data) => {
        updateStoredUser(data.user)
        setProfile(buildProfile(data.user))
      })
      .catch(() => {})

    apiRequest('/company')
      .then((data) => {
        if (Array.isArray(data.companies) && data.companies.length) setDrives([...data.companies, ...featuredCompanies])
      })
      .catch(() => {})
  }, [])

  const profileCompletion = useMemo(() => {
    const fields = [profile.name, profile.email, profile.course, profile.college, profile.location, profile.headline, profile.skills, profile.summary]
    return Math.round((fields.filter(Boolean).length / fields.length) * 100)
  }, [profile])

  const mySkills = useMemo(() => splitSkills(profile.skills), [profile.skills])

  // simple recommendation: open drives whose text mentions one of my skills
  const recommended = useMemo(() => {
    const skills = mySkills.map((skill) => skill.toLowerCase())
    const open = drives.filter((drive) => drive.status !== 'Closed')
    const scored = open.map((drive) => {
      const text = `${drive.role} ${drive.about} ${(drive.perks || []).join(' ')}`.toLowerCase()
      return { drive, score: skills.filter((skill) => text.includes(skill)).length }
    })
    return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((item) => item.drive)
  }, [drives, mySkills])

  const openEditor = () => {
    setDraft(profile)
    setIsEditing(true)
  }

  const handleDraftChange = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.value }))

  const handleSaveProfile = async () => {
    if (!draft.name.trim()) return setMessage({ type: 'error', text: 'Name cannot be empty.' })

    setSaving(true)
    const updates = {
      name: draft.name,
      course: draft.course,
      college: draft.college,
      location: draft.location,
      headline: draft.headline,
      skills: draft.skills,
      summary: draft.summary,
    }

    try {
      const data = await apiRequest('/student/me', { method: 'PUT', body: JSON.stringify(updates) })
      updateStoredUser(data.user)
      setProfile(buildProfile(data.user))
      setMessage({ type: 'success', text: data.message })
    } catch (error) {
      // offline fallback: keep changes in this browser
      const saved = updateStoredUser(updates)
      setProfile(buildProfile(saved))
      setMessage({ type: 'error', text: `Saved on this device only (${error.message})` })
    } finally {
      setSaving(false)
      setIsEditing(false)
    }
  }

  const handleDownloadResume = () => {
    const line = '='.repeat(48)
    const resume = [
      profile.name.toUpperCase(),
      profile.headline || profile.course,
      line,
      `Email    : ${profile.email}`,
      `College  : ${profile.college || '-'}`,
      `Course   : ${profile.course || '-'}`,
      `Location : ${profile.location || '-'}`,
      '',
      'SUMMARY',
      profile.summary || '-',
      '',
      'SKILLS',
      mySkills.length ? mySkills.map((skill) => `  • ${skill}`).join('\n') : '-',
      '',
      'RECENT APPLICATIONS',
      ...mockApplications.map((application) => `  • ${application.company} - ${application.role} (${application.status})`),
      '',
      'Generated with CampusBloom Placement Portal',
    ].join('\n')

    downloadTextFile(`${profile.name.toLowerCase().replace(/\s+/g, '-')}-resume.txt`, resume)
    setMessage({ type: 'success', text: 'Resume downloaded 📄' })
  }

  return (
    <div className='bg-gradient-to-b from-pink-50 to-blush py-8 sm:py-12'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6'>
        {/* header */}
        <div className='card-bloom relative overflow-hidden p-6 sm:p-8 lg:p-10'>
          <div className='absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-pink-200 via-rose-100 to-violet-200 sm:h-28' />
          <div className='relative flex flex-col gap-6 pt-8 lg:flex-row lg:items-end lg:justify-between'>
            <div className='flex flex-col gap-5 sm:flex-row sm:items-end'>
              <div className='w-fit rounded-[28px] bg-white p-1.5 shadow-lg shadow-pink-200'>
                <Avatar name={profile.name} className='h-24 w-24 text-3xl' rounded='rounded-3xl' />
              </div>
              <div>
                <p className='eyebrow'>Student Dashboard</p>
                <h1 className='mt-1 text-3xl font-bold text-plum-950 sm:text-4xl'>Hi, {profile.name.split(' ')[0]} 🌸</h1>
                <p className='mt-1 text-plum-700'>{profile.headline || profile.course || 'Add a headline to stand out'}</p>
                <p className='mt-1 text-sm text-plum-500'>{profile.email}</p>
              </div>
            </div>

            <div className='flex flex-wrap gap-3'>
              <button type='button' onClick={openEditor} className='btn-soft'>
                <PencilLine size={16} /> Edit Profile
              </button>
              <button type='button' onClick={handleDownloadResume} className='btn-bloom'>
                <Download size={16} /> Download Resume
              </button>
            </div>
          </div>

          <Alert status={message} className='relative mt-6' />
        </div>

        <div className='mt-6'>
          <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
        </div>

        {activeTab === 'overview' && (
          <>
            <div className='mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4'>
              <StatCard label='Job Offers' value='1' icon={Award} tone='pink' note='Microsoft 🎉' />
              <StatCard label='Active Applications' value='2' icon={Send} tone='violet' />
              <StatCard label='Total Applications' value={mockApplications.length} icon={Briefcase} tone='peach' />
              <StatCard label='Profile Completion' value={`${profileCompletion}%`} icon={FileCheck2} tone='mint' />
            </div>

            <div className='grid gap-6 xl:grid-cols-[1.4fr_1fr]'>
              <Panel>
                <div className='flex items-center justify-between gap-4'>
                  <h2 className='text-xl font-bold text-plum-950'>Recent Applications</h2>
                  <button type='button' onClick={() => setActiveTab('applications')} className='text-sm font-semibold text-pink-600 hover:underline'>See all</button>
                </div>
                <div className='mt-5 space-y-3'>
                  {mockApplications.slice(0, 3).map((application) => (
                    <div key={application.id} className='flex flex-col gap-3 rounded-2xl bg-pink-50/60 p-4 ring-1 ring-pink-100 sm:flex-row sm:items-center sm:justify-between'>
                      <div>
                        <h3 className='font-semibold text-plum-950'>{application.company}</h3>
                        <p className='text-sm text-plum-700'>{application.role} · applied {application.daysAgo} days ago</p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel>
                <h2 className='text-xl font-bold text-plum-950'>Profile strength</h2>
                <p className='mt-1 text-sm text-plum-500'>Complete profiles get noticed 3x more ✨</p>
                <p className='mt-5 text-4xl font-bold text-pink-600'>{profileCompletion}%</p>
                <ProgressBar value={profileCompletion} className='mt-3 h-3' />
                {profileCompletion < 100 && (
                  <button type='button' onClick={openEditor} className='btn-ghost mt-5'>
                    <Sparkles size={16} /> Complete my profile
                  </button>
                )}

                <h3 className='mt-8 font-semibold text-plum-950'>Upcoming</h3>
                <ul className='mt-3 space-y-3'>
                  {upcomingEvents.map((event) => (
                    <li key={event.title} className='flex items-center gap-3'>
                      <span className='flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-violet-50 text-[11px] font-bold leading-tight text-violet-600'>
                        <CalendarDays size={14} />
                        {event.date}
                      </span>
                      <div>
                        <p className='text-sm font-semibold text-plum-900'>{event.title}</p>
                        <p className='text-xs text-plum-500'>{event.time}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>

            <Panel>
              <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
                <h2 className='text-xl font-bold text-plum-950'>Recommended drives for you 💖</h2>
                <Link to='/companies' className='text-sm font-semibold text-pink-600 hover:underline'>Browse all drives</Link>
              </div>
              <div className='mt-5 grid gap-4 md:grid-cols-3'>
                {recommended.map((drive) => (
                  <div key={drive._id || drive.id} className='rounded-3xl bg-gradient-to-br from-pink-50 to-violet-50 p-5 ring-1 ring-pink-100'>
                    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-pink-500'>{drive.companyName}</p>
                    <h3 className='mt-2 font-semibold text-plum-950'>{drive.role}</h3>
                    <p className='mt-1 text-sm text-plum-700'>{drive.salaryPackage} · {drive.location}</p>
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}

        {activeTab === 'applications' && (
          <Panel>
            <h2 className='text-xl font-bold text-plum-950'>All Applications</h2>
            <div className='mt-5 space-y-4'>
              {mockApplications.map((application) => (
                <div key={application.id} className='rounded-2xl bg-white p-5 ring-1 ring-pink-100 transition hover:shadow-md hover:shadow-pink-100'>
                  <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                    <div className='flex items-center gap-4'>
                      <Avatar name={application.company} className='h-12 w-12 text-lg' rounded='rounded-2xl' />
                      <div>
                        <h3 className='font-semibold text-plum-950'>{application.company}</h3>
                        <p className='text-sm text-plum-700'>{application.role}</p>
                      </div>
                    </div>
                    <StatusBadge status={application.status} />
                  </div>
                  <p className='mt-3 text-sm text-plum-500'>Applied {application.daysAgo} days ago</p>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'education' && (
          <Panel>
            <div className='space-y-5'>
              <div className='rounded-3xl border-l-4 border-pink-400 bg-pink-50/60 p-6 sm:p-8'>
                <p className='flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-pink-500'><BookOpen size={14} /> Current programme</p>
                <h3 className='mt-2 text-xl font-bold text-plum-950'>{profile.course || 'Add your course'}</h3>
                <p className='mt-1 text-plum-700'>{profile.college || 'Add your college name from Edit Profile'}</p>
                <p className='mt-1 text-sm text-plum-500'>Expected graduation: May 2027</p>
              </div>
              <div className='rounded-3xl border-l-4 border-violet-400 bg-violet-50/60 p-6 sm:p-8'>
                <h3 className='text-xl font-bold text-plum-950'>Core subjects</h3>
                <p className='mt-2 text-plum-700'>Data Structures, Web Development, DBMS, Operating Systems, Software Engineering</p>
              </div>
              <div className='rounded-3xl border-l-4 border-orange-300 bg-orange-50/60 p-6 sm:p-8'>
                <h3 className='text-xl font-bold text-plum-950'>Certifications</h3>
                <p className='mt-2 text-plum-700'>MERN Stack Development - Industrial Training · Git & GitHub Essentials</p>
              </div>
            </div>
          </Panel>
        )}

        {activeTab === 'skills' && (
          <Panel>
            <h2 className='text-xl font-bold text-plum-950'>My skills</h2>
            <div className='mt-4 flex flex-wrap gap-2'>
              {mySkills.length ? (
                mySkills.map((skill) => <span key={skill} className='chip px-4 py-2 text-sm'>✿ {skill}</span>)
              ) : (
                <p className='text-plum-500'>No skills added yet.</p>
              )}
            </div>

            <h2 className='mt-10 text-xl font-bold text-plum-950'>Readiness scores</h2>
            <div className='mt-5 grid gap-5 lg:grid-cols-2'>
              {improvementAreas.map((item) => (
                <div key={item.area} className='rounded-3xl bg-pink-50/60 p-6 ring-1 ring-pink-100'>
                  <div className='mb-3 flex items-center justify-between gap-4'>
                    <p className='font-semibold text-plum-900'>{item.area}</p>
                    <span className='text-lg font-bold text-pink-600'>{item.score}%</span>
                  </div>
                  <ProgressBar value={item.score} className='h-3' />
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      {isEditing && (
        <Modal eyebrow='Edit Profile' title='Update your placement details' onClose={() => setIsEditing(false)} size='max-w-3xl'>
          <div className='mt-6 grid gap-4 sm:grid-cols-2'>
            {[
              ['name', 'Full name'],
              ['headline', 'Headline (e.g. MERN Stack Developer)'],
              ['course', 'Course'],
              ['college', 'College'],
              ['location', 'City'],
            ].map(([field, label]) => (
              <label key={field} className='block text-sm font-medium text-plum-700'>
                {label}
                <input type='text' value={draft[field]} onChange={handleDraftChange(field)} className='input-bloom' />
              </label>
            ))}
            <label className='block text-sm font-medium text-plum-700'>
              Email
              <input type='email' value={draft.email} disabled className='input-bloom cursor-not-allowed opacity-60' />
            </label>
          </div>

          <label className='mt-4 block text-sm font-medium text-plum-700'>
            Skills <span className='font-normal text-plum-500'>(comma separated)</span>
            <textarea rows='2' value={draft.skills} onChange={handleDraftChange('skills')} className='input-bloom resize-none' />
          </label>

          <label className='mt-4 block text-sm font-medium text-plum-700'>
            About me
            <textarea rows='4' value={draft.summary} onChange={handleDraftChange('summary')} className='input-bloom resize-none' />
          </label>

          <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            <button type='button' onClick={() => setIsEditing(false)} className='btn-soft'>Cancel</button>
            <button type='button' onClick={handleSaveProfile} disabled={saving} className='btn-bloom'>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
