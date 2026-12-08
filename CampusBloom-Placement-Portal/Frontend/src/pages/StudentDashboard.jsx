import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, BookOpen, Briefcase, CalendarDays, Download, FileCheck2, PencilLine, Send, Sparkles, Undo2 } from 'lucide-react'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { Panel, ProgressBar, StatCard, StatusBadge, Tabs } from '../components/DashboardBits'
import { apiRequest } from '../services/api'
import { getStoredAuth, updateStoredUser } from '../utils/auth'
import { dayAndMonth, downloadTextFile, formatDateTime, splitSkills, timeAgo } from '../utils/format'
import { ACTIVE_STATUSES, driveIdOf } from '../utils/applications'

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
    graduationYear: user.graduationYear || '',
    certifications: user.certifications || '',
  }
}

const driveText = (drive) => `${drive.role} ${drive.about || ''} ${(drive.perks || []).join(' ')}`.toLowerCase()

export default function StudentDashboard() {
  const [profile, setProfile] = useState(() => buildProfile(getStoredAuth()?.user))
  const [draft, setDraft] = useState(profile)
  const [activeTab, setActiveTab] = useState('overview')
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [drives, setDrives] = useState([])
  const [applications, setApplications] = useState([])
  // the admin account logs in on the Student tab but has no applications of its own
  const [isAdmin] = useState(() => getStoredAuth()?.user?.role === 'admin')
  const [loadingApplications, setLoadingApplications] = useState(!isAdmin)
  const [applyingId, setApplyingId] = useState(null)

  // refresh profile, my applications and the open drives
  useEffect(() => {
    apiRequest('/student/me')
      .then((data) => {
        updateStoredUser(data.user)
        setProfile(buildProfile(data.user))
      })
      .catch(() => {})

    if (!isAdmin) {
      apiRequest('/student/applications')
        .then((data) => setApplications(data.applications || []))
        .catch((error) => setMessage({ type: 'error', text: `Couldn't load your applications: ${error.message}` }))
        .finally(() => setLoadingApplications(false))
    }

    apiRequest('/company')
      .then((data) => setDrives(Array.isArray(data.companies) ? data.companies : []))
      .catch(() => {})
  }, [isAdmin])

  const offers = applications.filter((application) => application.status === 'Selected')
  const activeApplications = applications.filter((application) => ACTIVE_STATUSES.includes(application.status))
  const appliedDriveIds = useMemo(() => new Set(applications.map(driveIdOf)), [applications])
  const openDrives = useMemo(() => drives.filter((drive) => drive.status !== 'Closed'), [drives])

  // interviews first by date; ones without a date go last
  const interviews = useMemo(
    () =>
      applications
        .filter((application) => application.status === 'Interview')
        .sort((a, b) => (a.interviewAt ? new Date(a.interviewAt) : Infinity) - (b.interviewAt ? new Date(b.interviewAt) : Infinity)),
    [applications],
  )

  const profileCompletion = useMemo(() => {
    const fields = [profile.name, profile.email, profile.course, profile.college, profile.location, profile.headline, profile.skills, profile.summary, profile.graduationYear]
    return Math.round((fields.filter(Boolean).length / fields.length) * 100)
  }, [profile])

  const mySkills = useMemo(() => splitSkills(profile.skills), [profile.skills])

  // simple recommendation: open drives I haven't applied to, best skill match first
  const recommended = useMemo(() => {
    const skills = mySkills.map((skill) => skill.toLowerCase())
    const scored = openDrives
      .filter((drive) => !appliedDriveIds.has(drive._id))
      .map((drive) => ({ drive, score: skills.filter((skill) => driveText(drive).includes(skill)).length }))
    return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((item) => item.drive)
  }, [openDrives, appliedDriveIds, mySkills])

  // how many open drives mention each of my skills
  const skillDemand = useMemo(
    () => mySkills.map((skill) => ({ skill, count: openDrives.filter((drive) => driveText(drive).includes(skill.toLowerCase())).length })),
    [mySkills, openDrives],
  )

  const handleApply = async (drive) => {
    setApplyingId(drive._id)
    try {
      const data = await apiRequest('/student/applications', { method: 'POST', body: JSON.stringify({ driveId: drive._id }) })
      setApplications((current) => [data.application, ...current])
      setMessage({ type: 'success', text: data.message })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setApplyingId(null)
    }
  }

  const handleWithdraw = async (application) => {
    if (!window.confirm(`Withdraw your application to ${application.drive.companyName}?`)) return
    try {
      const data = await apiRequest(`/student/applications/${application._id}`, { method: 'DELETE' })
      setApplications((current) => current.filter((item) => item._id !== application._id))
      setMessage({ type: 'success', text: data.message })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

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
      graduationYear: draft.graduationYear,
      certifications: draft.certifications,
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
      `Graduating: ${profile.graduationYear || '-'}`,
      '',
      'SUMMARY',
      profile.summary || '-',
      '',
      'SKILLS',
      mySkills.length ? mySkills.map((skill) => `  • ${skill}`).join('\n') : '-',
      '',
      'CERTIFICATIONS',
      splitSkills(profile.certifications).map((item) => `  • ${item}`).join('\n') || '-',
      '',
      'RECENT APPLICATIONS',
      ...(applications.length
        ? applications.map((application) => `  • ${application.drive.companyName} - ${application.drive.role} (${application.status})`)
        : ['  -']),
      '',
      'Generated with CampusBloom Placement Portal',
    ].join('\n')

    downloadTextFile(`${profile.name.toLowerCase().replace(/\s+/g, '-')}-resume.txt`, resume)
    setMessage({ type: 'success', text: 'Resume downloaded 📄' })
  }

  return (
    <div className='bg-gradient-to-b from-violet-50 to-blush py-8 sm:py-12'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6'>
        {/* header */}
        <div className='card-bloom relative overflow-hidden p-6 sm:p-8 lg:p-10'>
          <div className='absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-violet-200 via-indigo-100 to-indigo-200 sm:h-28' />
          <div className='relative flex flex-col gap-6 pt-8 lg:flex-row lg:items-end lg:justify-between'>
            <div className='flex flex-col gap-5 sm:flex-row sm:items-end'>
              <div className='w-fit rounded-[28px] bg-white p-1.5 shadow-lg shadow-violet-200'>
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
              <StatCard label='Job Offers' value={offers.length} icon={Award} tone='pink' note={offers[0] ? `${offers[0].drive.companyName} 🎉` : undefined} />
              <StatCard label='Active Applications' value={activeApplications.length} icon={Send} tone='violet' />
              <StatCard label='Total Applications' value={applications.length} icon={Briefcase} tone='peach' />
              <StatCard label='Profile Completion' value={`${profileCompletion}%`} icon={FileCheck2} tone='mint' />
            </div>

            <div className='grid gap-6 xl:grid-cols-[1.4fr_1fr]'>
              <Panel>
                <div className='flex items-center justify-between gap-4'>
                  <h2 className='text-xl font-bold text-plum-950'>Recent Applications</h2>
                  <button type='button' onClick={() => setActiveTab('applications')} className='text-sm font-semibold text-violet-600 hover:underline'>See all</button>
                </div>
                <div className='mt-5 space-y-3'>
                  {loadingApplications && <p className='text-plum-500'>Loading your applications…</p>}
                  {!loadingApplications && applications.length === 0 && (
                    <div className='rounded-3xl border-2 border-dashed border-violet-200 p-8 text-center'>
                      <p className='font-semibold text-plum-900'>You haven't applied anywhere yet 🌱</p>
                      <p className='mt-1 text-sm text-plum-500'>Browse open drives and apply in one click.</p>
                      <Link to='/companies' className='btn-bloom mt-5'>Explore drives</Link>
                    </div>
                  )}
                  {applications.slice(0, 3).map((application) => (
                    <div key={application._id} className='flex flex-col gap-3 rounded-2xl bg-violet-50/60 p-4 ring-1 ring-violet-100 sm:flex-row sm:items-center sm:justify-between'>
                      <div>
                        <h3 className='font-semibold text-plum-950'>{application.drive.companyName}</h3>
                        <p className='text-sm text-plum-700'>{application.drive.role} · applied {timeAgo(application.createdAt)}</p>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel>
                <h2 className='text-xl font-bold text-plum-950'>Profile strength</h2>
                <p className='mt-1 text-sm text-plum-500'>Complete profiles get noticed 3x more ✨</p>
                <p className='mt-5 text-4xl font-bold text-violet-600'>{profileCompletion}%</p>
                <ProgressBar value={profileCompletion} className='mt-3 h-3' />
                {profileCompletion < 100 && (
                  <button type='button' onClick={openEditor} className='btn-ghost mt-5'>
                    <Sparkles size={16} /> Complete my profile
                  </button>
                )}

                <h3 className='mt-8 font-semibold text-plum-950'>Upcoming interviews</h3>
                {interviews.length === 0 && <p className='mt-3 text-sm text-plum-500'>No interviews scheduled yet. They'll appear here when a recruiter moves you to the interview stage.</p>}
                <ul className='mt-3 space-y-3'>
                  {interviews.map((application) => {
                    const date = application.interviewAt ? dayAndMonth(application.interviewAt) : null
                    return (
                      <li key={application._id} className='flex items-center gap-3'>
                        <span className='flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-indigo-50 text-[11px] font-bold leading-tight text-indigo-600'>
                          {date ? (
                            <>
                              <span className='text-base'>{date.day}</span>
                              {date.month}
                            </>
                          ) : (
                            <CalendarDays size={16} />
                          )}
                        </span>
                        <div>
                          <p className='text-sm font-semibold text-plum-900'>{application.drive.companyName} - {application.drive.role}</p>
                          <p className='text-xs text-plum-500'>{application.interviewAt ? formatDateTime(application.interviewAt) : 'Date to be announced'}</p>
                          {application.note && <p className='mt-0.5 text-xs text-plum-700'>{application.note}</p>}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </Panel>
            </div>

            <Panel>
              <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
                <h2 className='text-xl font-bold text-plum-950'>Recommended drives for you 💜</h2>
                <Link to='/companies' className='text-sm font-semibold text-violet-600 hover:underline'>Browse all drives</Link>
              </div>
              {recommended.length === 0 && (
                <p className='mt-5 text-plum-500'>
                  {openDrives.length ? "You've applied to every open drive - nice! 🎉" : 'No open drives right now. Check back soon.'}
                </p>
              )}
              <div className='mt-5 grid gap-4 md:grid-cols-3'>
                {recommended.map((drive) => (
                  <div key={drive._id} className='flex flex-col rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 p-5 ring-1 ring-violet-100'>
                    <p className='text-xs font-semibold uppercase tracking-[0.2em] text-violet-600'>{drive.companyName}</p>
                    <h3 className='mt-2 font-semibold text-plum-950'>{drive.role}</h3>
                    <p className='mt-1 text-sm text-plum-700'>{drive.salaryPackage} · {drive.location}</p>
                    <button type='button' onClick={() => handleApply(drive)} disabled={applyingId === drive._id} className='btn-ghost mt-4 w-fit'>
                      <Send size={15} /> {applyingId === drive._id ? 'Applying…' : 'Apply'}
                    </button>
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}

        {activeTab === 'applications' && (
          <Panel>
            <h2 className='text-xl font-bold text-plum-950'>All Applications ({applications.length})</h2>
            <div className='mt-5 space-y-4'>
              {!loadingApplications && applications.length === 0 && (
                <p className='text-plum-500'>
                  No applications yet. <Link to='/companies' className='font-semibold text-violet-600 hover:underline'>Browse open drives</Link>
                </p>
              )}
              {applications.map((application) => (
                <div key={application._id} className='rounded-2xl bg-white p-5 ring-1 ring-violet-100 transition hover:shadow-md hover:shadow-violet-100'>
                  <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                    <div className='flex items-center gap-4'>
                      <Avatar name={application.drive.companyName} className='h-12 w-12 text-lg' rounded='rounded-2xl' />
                      <div>
                        <h3 className='font-semibold text-plum-950'>{application.drive.companyName}</h3>
                        <p className='text-sm text-plum-700'>{application.drive.role} · {application.drive.salaryPackage}</p>
                      </div>
                    </div>
                    <StatusBadge status={application.status} />
                  </div>
                  <div className='mt-3 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between'>
                    <div className='text-plum-500'>
                      <p>Applied {timeAgo(application.createdAt)}</p>
                      {application.interviewAt && <p className='font-medium text-indigo-600'>Interview: {formatDateTime(application.interviewAt)}</p>}
                      {application.note && <p className='text-plum-700'>Recruiter note: {application.note}</p>}
                    </div>
                    {application.status === 'Applied' && (
                      <button type='button' onClick={() => handleWithdraw(application)} className='btn-ghost w-fit'>
                        <Undo2 size={15} /> Withdraw
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'education' && (
          <Panel>
            <div className='space-y-5'>
              <div className='rounded-3xl border-l-4 border-violet-400 bg-violet-50/60 p-6 sm:p-8'>
                <p className='flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-600'><BookOpen size={14} /> Current programme</p>
                <h3 className='mt-2 text-xl font-bold text-plum-950'>{profile.course || 'Add your course'}</h3>
                <p className='mt-1 text-plum-700'>{profile.college || 'Add your college name from Edit Profile'}</p>
                <p className='mt-1 text-sm text-plum-500'>
                  {profile.graduationYear ? `Expected graduation: ${profile.graduationYear}` : 'Add your graduation year from Edit Profile'}
                </p>
              </div>
              <div className='rounded-3xl border-l-4 border-orange-300 bg-orange-50/60 p-6 sm:p-8'>
                <h3 className='text-xl font-bold text-plum-950'>Certifications</h3>
                {splitSkills(profile.certifications).length ? (
                  <div className='mt-3 flex flex-wrap gap-2'>
                    {splitSkills(profile.certifications).map((item) => <span key={item} className='chip bg-white px-4 py-2 text-sm'>{item}</span>)}
                  </div>
                ) : (
                  <p className='mt-2 text-plum-700'>No certifications added yet. Add them from Edit Profile.</p>
                )}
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

            <h2 className='mt-10 text-xl font-bold text-plum-950'>Demand for your skills</h2>
            <p className='mt-1 text-sm text-plum-500'>How many of the {openDrives.length} open drives mention each skill.</p>
            <div className='mt-5 grid gap-5 lg:grid-cols-2'>
              {skillDemand.map((item) => (
                <div key={item.skill} className='rounded-3xl bg-violet-50/60 p-6 ring-1 ring-violet-100'>
                  <div className='mb-3 flex items-center justify-between gap-4'>
                    <p className='font-semibold text-plum-900'>{item.skill}</p>
                    <span className='text-lg font-bold text-violet-600'>{item.count} {item.count === 1 ? 'drive' : 'drives'}</span>
                  </div>
                  <ProgressBar value={openDrives.length ? (item.count / openDrives.length) * 100 : 0} className='h-3' />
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
              ['graduationYear', 'Graduation year'],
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
            Certifications <span className='font-normal text-plum-500'>(comma separated)</span>
            <input type='text' value={draft.certifications} onChange={handleDraftChange('certifications')} placeholder='e.g. MERN Stack Development, AWS Cloud Practitioner' className='input-bloom' />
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
