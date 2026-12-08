import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Briefcase, CalendarClock, Eye, Mail, MapPin, PencilLine, Plus, Trash2, UserCheck, Users } from 'lucide-react'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { Panel, ProgressBar, StatCard, StatusBadge, Tabs } from '../components/DashboardBits'
import { apiRequest } from '../services/api'
import { getStoredAuth, updateStoredUser } from '../utils/auth'
import { formatDateTime, splitSkills, timeAgo, toLocalInputValue } from '../utils/format'
import { APPLICATION_STATUSES, driveIdOf } from '../utils/applications'

const TABS = ['overview', 'drives', 'applicants', 'analytics']
const emptyDrive = { role: '', salaryPackage: '', location: '', perks: '', status: 'Open', about: '' }

function buildProfile(user = {}) {
  return {
    companyName: user.companyName || user.name || 'Company',
    email: user.email || '',
    industry: user.industry || 'Technology',
    location: user.location || '',
    about: user.about || '',
  }
}

// what the recruiter can edit for one applicant
const reviewDraftOf = (application) => ({
  status: application.status,
  interviewAt: toLocalInputValue(application.interviewAt),
  note: application.note || '',
})

export default function CompanyDashboard() {
  const [profile, setProfile] = useState(() => buildProfile(getStoredAuth()?.user))
  const [profileDraft, setProfileDraft] = useState(profile)
  const [activeTab, setActiveTab] = useState('overview')
  const [drives, setDrives] = useState([])
  const [loadingDrives, setLoadingDrives] = useState(true)
  const [applications, setApplications] = useState([])
  const [loadingApplications, setLoadingApplications] = useState(true)
  const [driveFilter, setDriveFilter] = useState('all')
  const [isEditing, setIsEditing] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const [driveForm, setDriveForm] = useState(emptyDrive)
  const [selectedDrive, setSelectedDrive] = useState(null)
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [reviewDraft, setReviewDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    apiRequest('/company/profile')
      .then((data) => {
        updateStoredUser(data.user)
        setProfile(buildProfile(data.user))
      })
      .catch(() => {})

    apiRequest('/company/mine')
      .then((data) => setDrives(data.companies || []))
      .catch((error) => setMessage({ type: 'error', text: error.message }))
      .finally(() => setLoadingDrives(false))

    apiRequest('/company/applications')
      .then((data) => setApplications(data.applications || []))
      .catch((error) => setMessage({ type: 'error', text: `Couldn't load applicants: ${error.message}` }))
      .finally(() => setLoadingApplications(false))
  }, [])

  const openDrives = useMemo(() => drives.filter((drive) => drive.status !== 'Closed'), [drives])
  const openShare = drives.length ? Math.round((openDrives.length / drives.length) * 100) : 0
  const countByStatus = (status) => applications.filter((application) => application.status === status).length
  const offered = countByStatus('Selected')
  const interviewing = countByStatus('Interview')
  const selectionRate = applications.length ? Math.round((offered / applications.length) * 100) : 0

  const applicantsPerDrive = useMemo(() => {
    const counts = {}
    for (const application of applications) {
      const id = driveIdOf(application)
      counts[id] = (counts[id] || 0) + 1
    }
    return counts
  }, [applications])

  const visibleApplications = driveFilter === 'all' ? applications : applications.filter((application) => driveIdOf(application) === driveFilter)

  // ---------- profile ----------
  const openProfileEditor = () => {
    setProfileDraft(profile)
    setIsEditing(true)
  }

  const handleProfileSave = async () => {
    if (!profileDraft.companyName.trim()) return setMessage({ type: 'error', text: 'Company name cannot be empty.' })
    setBusy(true)
    try {
      const data = await apiRequest('/company/profile', {
        method: 'PUT',
        body: JSON.stringify({
          companyName: profileDraft.companyName,
          industry: profileDraft.industry,
          location: profileDraft.location,
          about: profileDraft.about,
        }),
      })
      updateStoredUser(data.user)
      setProfile(buildProfile(data.user))
      setDrives((current) => current.map((drive) => ({ ...drive, companyName: data.user.companyName })))
      setMessage({ type: 'success', text: data.message })
      setIsEditing(false)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  // ---------- drives ----------
  const handleDriveChange = (field) => (event) => setDriveForm((current) => ({ ...current, [field]: event.target.value }))

  const handlePostDrive = async () => {
    if (!driveForm.role.trim() || !driveForm.salaryPackage.trim() || !driveForm.location.trim()) {
      return setMessage({ type: 'error', text: 'Please add the job role, package and location.' })
    }

    setBusy(true)
    try {
      const data = await apiRequest('/company', { method: 'POST', body: JSON.stringify(driveForm) })
      setDrives((current) => [data.company, ...current])
      setDriveForm(emptyDrive)
      setIsPosting(false)
      setMessage({ type: 'success', text: `${data.message} It's now live on the Companies page.` })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const toggleDriveStatus = async (drive) => {
    const status = drive.status === 'Closed' ? 'Open' : 'Closed'
    try {
      const data = await apiRequest(`/company/${drive._id}`, { method: 'PUT', body: JSON.stringify({ status }) })
      setDrives((current) => current.map((item) => (item._id === drive._id ? data.company : item)))
      setSelectedDrive((current) => (current?._id === drive._id ? data.company : current))
      setMessage({ type: 'success', text: `${drive.role} is now ${status.toLowerCase()}.` })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  const deleteDrive = async (drive) => {
    if (!window.confirm(`Delete the "${drive.role}" drive? This cannot be undone.`)) return
    try {
      await apiRequest(`/company/${drive._id}`, { method: 'DELETE' })
      setDrives((current) => current.filter((item) => item._id !== drive._id))
      setApplications((current) => current.filter((application) => driveIdOf(application) !== drive._id))
      setSelectedDrive(null)
      setMessage({ type: 'success', text: 'Drive deleted.' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  // ---------- applicants ----------
  const openApplication = (application) => {
    setSelectedApplication(application)
    setReviewDraft(reviewDraftOf(application))
  }

  const handleReviewSave = async () => {
    setBusy(true)
    try {
      const data = await apiRequest(`/company/applications/${selectedApplication._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: reviewDraft.status,
          interviewAt: reviewDraft.interviewAt ? new Date(reviewDraft.interviewAt).toISOString() : null,
          note: reviewDraft.note,
        }),
      })
      setApplications((current) => current.map((item) => (item._id === data.application._id ? data.application : item)))
      setMessage({ type: 'success', text: `${data.application.student.name} is now "${data.application.status}".` })
      setSelectedApplication(null)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const renderDriveRow = (drive) => (
    <div key={drive._id} className='flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-violet-100 transition hover:shadow-md hover:shadow-violet-100 sm:flex-row sm:items-center sm:justify-between'>
      <div>
        <div className='flex flex-wrap items-center gap-3'>
          <h3 className='text-lg font-semibold text-plum-950'>{drive.role}</h3>
          <StatusBadge status={drive.status || 'Open'} />
        </div>
        <p className='mt-1 flex flex-wrap items-center gap-x-3 text-sm text-plum-700'>
          <span>{drive.salaryPackage}</span>
          <span className='inline-flex items-center gap-1'><MapPin size={13} /> {drive.location}</span>
          <span className='text-plum-500'>Posted {timeAgo(drive.createdAt)}</span>
          <span className='inline-flex items-center gap-1 font-medium text-indigo-600'><Users size={13} /> {applicantsPerDrive[drive._id] || 0} {applicantsPerDrive[drive._id] === 1 ? 'applicant' : 'applicants'}</span>
        </p>
      </div>
      <div className='flex flex-wrap gap-2'>
        <button type='button' onClick={() => setSelectedDrive(drive)} className='btn-ghost'><Eye size={15} /> Details</button>
        <button type='button' onClick={() => toggleDriveStatus(drive)} className='btn-ghost'>{drive.status === 'Closed' ? 'Reopen' : 'Close'}</button>
        <button type='button' onClick={() => deleteDrive(drive)} className='btn-ghost text-rose-600 hover:bg-rose-50' aria-label={`Delete ${drive.role}`}><Trash2 size={15} /></button>
      </div>
    </div>
  )

  const renderApplicantRow = (application) => (
    <div key={application._id} className='flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-violet-100 sm:flex-row sm:items-center sm:justify-between'>
      <div className='flex items-center gap-4'>
        <Avatar name={application.student.name} src={application.student.profilePicture} className='h-12 w-12 text-lg' />
        <div>
          <h3 className='font-semibold text-plum-950'>{application.student.name}</h3>
          <p className='text-sm text-plum-700'>{application.drive.role} · applied {timeAgo(application.createdAt)}</p>
        </div>
      </div>
      <div className='flex items-center gap-3'>
        <StatusBadge status={application.status} />
        <button type='button' onClick={() => openApplication(application)} className='btn-ghost'>Review</button>
      </div>
    </div>
  )

  const applicantsEmptyState = !loadingApplications && applications.length === 0 && (
    <p className='text-plum-500'>No applications yet. Students can apply from the Companies page once your drive is open.</p>
  )

  return (
    <div className='bg-gradient-to-b from-indigo-50 via-violet-50 to-blush py-8 sm:py-12'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6'>
        {/* header */}
        <div className='card-bloom relative overflow-hidden p-6 sm:p-8 lg:p-10'>
          <div className='absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-indigo-200 via-violet-100 to-indigo-200 sm:h-28' />
          <div className='relative flex flex-col gap-6 pt-8 lg:flex-row lg:items-end lg:justify-between'>
            <div className='flex flex-col gap-5 sm:flex-row sm:items-end'>
              <div className='w-fit rounded-[28px] bg-white p-1.5 shadow-lg shadow-indigo-200'>
                <Avatar name={profile.companyName} className='h-24 w-24 text-3xl' rounded='rounded-3xl' />
              </div>
              <div>
                <p className='eyebrow'>Recruiter Dashboard</p>
                <h1 className='mt-1 text-3xl font-bold text-plum-950 sm:text-4xl'>{profile.companyName}</h1>
                <p className='mt-1 text-plum-700'>{profile.industry}{profile.location ? ` · ${profile.location}` : ''}</p>
                <p className='mt-1 text-sm text-plum-500'>{profile.email}</p>
              </div>
            </div>

            <div className='flex flex-wrap gap-3'>
              <button type='button' onClick={openProfileEditor} className='btn-soft'><PencilLine size={16} /> Edit Profile</button>
              <button type='button' onClick={() => setIsPosting(true)} className='btn-bloom'><Plus size={16} /> Post New Drive</button>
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
              <StatCard label='Active Drives' value={openDrives.length} icon={Briefcase} tone='pink' />
              <StatCard label='Applicants' value={applications.length} icon={Users} tone='violet' />
              <StatCard label='In Interview' value={interviewing} icon={CalendarClock} tone='peach' />
              <StatCard label='Offers Made' value={offered} icon={UserCheck} tone='mint' />
            </div>

            <Panel>
              <div className='flex items-center justify-between gap-4'>
                <h2 className='text-xl font-bold text-plum-950'>Active Drives</h2>
                <button type='button' onClick={() => setIsPosting(true)} className='btn-ghost'><Plus size={15} /> New</button>
              </div>
              <div className='mt-5 space-y-3'>
                {loadingDrives && <p className='text-plum-500'>Loading your drives…</p>}
                {!loadingDrives && openDrives.length === 0 && (
                  <div className='rounded-3xl border-2 border-dashed border-violet-200 p-8 text-center'>
                    <p className='font-semibold text-plum-900'>No open drives yet 🌱</p>
                    <p className='mt-1 text-sm text-plum-500'>Post your first campus drive - it shows up on the Companies page instantly.</p>
                    <button type='button' onClick={() => setIsPosting(true)} className='btn-bloom mt-5'><Plus size={16} /> Post a drive</button>
                  </div>
                )}
                {openDrives.map(renderDriveRow)}
              </div>
            </Panel>

            <Panel>
              <div className='flex items-center justify-between gap-4'>
                <h2 className='text-xl font-bold text-plum-950'>Recent Applicants</h2>
                <button type='button' onClick={() => setActiveTab('applicants')} className='text-sm font-semibold text-violet-600 hover:underline'>See all</button>
              </div>
              <div className='mt-5 space-y-3'>
                {loadingApplications && <p className='text-plum-500'>Loading applicants…</p>}
                {applicantsEmptyState}
                {applications.slice(0, 4).map(renderApplicantRow)}
              </div>
            </Panel>
          </>
        )}

        {activeTab === 'drives' && (
          <Panel>
            <div className='flex items-center justify-between gap-4'>
              <h2 className='text-xl font-bold text-plum-950'>All Drives ({drives.length})</h2>
              <button type='button' onClick={() => setIsPosting(true)} className='btn-bloom'><Plus size={16} /> Post New Drive</button>
            </div>
            <div className='mt-5 space-y-3'>
              {!loadingDrives && drives.length === 0 && <p className='text-plum-500'>You haven't posted any drives yet.</p>}
              {drives.map(renderDriveRow)}
            </div>
          </Panel>
        )}

        {activeTab === 'applicants' && (
          <Panel>
            <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
              <div>
                <h2 className='text-xl font-bold text-plum-950'>Applicants ({visibleApplications.length})</h2>
                <p className='mt-1 text-sm text-plum-500'>Students who applied to your drives. Open one to change their stage or schedule an interview.</p>
              </div>
              <select value={driveFilter} onChange={(event) => setDriveFilter(event.target.value)} className='input-bloom mt-0 sm:w-64' aria-label='Filter by drive'>
                <option value='all'>All drives</option>
                {drives.map((drive) => <option key={drive._id} value={drive._id}>{drive.role}</option>)}
              </select>
            </div>
            <div className='mt-6'>{applicantsEmptyState}</div>
            <div className='mt-2 grid gap-5 md:grid-cols-2'>
              {visibleApplications.map((application) => (
                <div key={application._id} className='rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 p-6 ring-1 ring-violet-100'>
                  <div className='flex items-center gap-4'>
                    <Avatar name={application.student.name} src={application.student.profilePicture} className='h-14 w-14 text-xl' rounded='rounded-2xl' />
                    <div className='min-w-0'>
                      <h3 className='truncate font-semibold text-plum-950'>{application.student.name}</h3>
                      <p className='truncate text-sm text-plum-700'>{application.student.course} · for {application.drive.role}</p>
                    </div>
                    <div className='ml-auto'><StatusBadge status={application.status} /></div>
                  </div>
                  <div className='mt-4 flex flex-wrap gap-2'>
                    {splitSkills(application.student.skills).slice(0, 4).map((skill) => <span key={skill} className='chip bg-white'>{skill}</span>)}
                  </div>
                  {application.interviewAt && (
                    <p className='mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-600'><CalendarClock size={14} /> Interview {formatDateTime(application.interviewAt)}</p>
                  )}
                  <button type='button' onClick={() => openApplication(application)} className='btn-soft mt-5 w-full'>Review Applicant</button>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'analytics' && (
          <Panel>
            <h2 className='flex items-center gap-2 text-xl font-bold text-plum-950'><BarChart3 size={20} className='text-violet-600' /> Recruitment Analytics</h2>
            <div className='mt-6 grid gap-5 lg:grid-cols-3'>
              <div className='rounded-3xl bg-violet-50/70 p-6 ring-1 ring-violet-100'>
                <p className='text-sm font-semibold text-plum-700'>Total applicants</p>
                <p className='mt-3 text-4xl font-bold text-plum-950'>{applications.length}</p>
                <p className='mt-1 text-sm text-plum-500'>across {drives.length} {drives.length === 1 ? 'drive' : 'drives'}</p>
              </div>
              <div className='rounded-3xl bg-indigo-50/70 p-6 ring-1 ring-indigo-100'>
                <p className='text-sm font-semibold text-plum-700'>Selection rate</p>
                <p className='mt-3 text-4xl font-bold text-plum-950'>{selectionRate}%</p>
                <ProgressBar value={selectionRate} className='mt-4 h-3' />
              </div>
              <div className='rounded-3xl bg-orange-50/70 p-6 ring-1 ring-orange-100'>
                <p className='text-sm font-semibold text-plum-700'>Drives open right now</p>
                <p className='mt-3 text-4xl font-bold text-plum-950'>{openDrives.length}<span className='text-xl text-plum-500'> / {drives.length}</span></p>
                <ProgressBar value={openShare} className='mt-4 h-3' />
              </div>
            </div>

            <h3 className='mt-10 font-semibold text-plum-950'>Hiring pipeline</h3>
            <div className='mt-4 space-y-4'>
              {APPLICATION_STATUSES.map((stage) => {
                const count = countByStatus(stage)
                const percent = applications.length ? Math.round((count / applications.length) * 100) : 0
                return (
                  <div key={stage}>
                    <div className='mb-2 flex justify-between text-sm'>
                      <span className='font-medium text-plum-700'>{stage}</span>
                      <span className='font-semibold text-plum-950'>{count} {count === 1 ? 'applicant' : 'applicants'}</span>
                    </div>
                    <ProgressBar value={percent} className='h-3' />
                  </div>
                )
              })}
            </div>

            <h3 className='mt-10 font-semibold text-plum-950'>Applicants per drive</h3>
            <div className='mt-4 space-y-4'>
              {drives.length === 0 && <p className='text-sm text-plum-500'>Post a drive to start receiving applications.</p>}
              {drives.map((drive) => {
                const count = applicantsPerDrive[drive._id] || 0
                const most = Math.max(1, ...Object.values(applicantsPerDrive))
                return (
                  <div key={drive._id}>
                    <div className='mb-2 flex justify-between text-sm'>
                      <span className='font-medium text-plum-700'>{drive.role}</span>
                      <span className='font-semibold text-plum-950'>{count}</span>
                    </div>
                    <ProgressBar value={(count / most) * 100} className='h-3' />
                  </div>
                )
              })}
            </div>
          </Panel>
        )}
      </div>

      {isEditing && (
        <Modal eyebrow='Edit Profile' title='Update your company details' onClose={() => setIsEditing(false)} size='max-w-3xl'>
          <div className='mt-6 grid gap-4 sm:grid-cols-2'>
            {[
              ['companyName', 'Company name'],
              ['industry', 'Industry'],
              ['location', 'Head office city'],
            ].map(([field, label]) => (
              <label key={field} className='block text-sm font-medium text-plum-700'>
                {label}
                <input type='text' value={profileDraft[field]} onChange={(e) => setProfileDraft((d) => ({ ...d, [field]: e.target.value }))} className='input-bloom' />
              </label>
            ))}
            <label className='block text-sm font-medium text-plum-700'>
              Email
              <input type='email' value={profileDraft.email} disabled className='input-bloom cursor-not-allowed opacity-60' />
            </label>
          </div>
          <label className='mt-4 block text-sm font-medium text-plum-700'>
            About the company
            <textarea rows='4' value={profileDraft.about} onChange={(e) => setProfileDraft((d) => ({ ...d, about: e.target.value }))} className='input-bloom resize-none' />
          </label>
          <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            <button type='button' onClick={() => setIsEditing(false)} className='btn-soft'>Cancel</button>
            <button type='button' onClick={handleProfileSave} disabled={busy} className='btn-bloom'>{busy ? 'Saving…' : 'Save changes'}</button>
          </div>
        </Modal>
      )}

      {isPosting && (
        <Modal eyebrow='Post New Drive' title='Create a campus opening 🌷' onClose={() => setIsPosting(false)} size='max-w-3xl'>
          <div className='mt-6 grid gap-4 sm:grid-cols-2'>
            <label className='block text-sm font-medium text-plum-700 sm:col-span-2'>
              Job role
              <input type='text' value={driveForm.role} onChange={handleDriveChange('role')} placeholder='e.g. React Developer' className='input-bloom' />
            </label>
            <label className='block text-sm font-medium text-plum-700'>
              Package
              <input type='text' value={driveForm.salaryPackage} onChange={handleDriveChange('salaryPackage')} placeholder='e.g. 12 LPA' className='input-bloom' />
            </label>
            <label className='block text-sm font-medium text-plum-700'>
              Location
              <input type='text' value={driveForm.location} onChange={handleDriveChange('location')} placeholder='e.g. Pune / Remote' className='input-bloom' />
            </label>
            <label className='block text-sm font-medium text-plum-700'>
              Perks <span className='font-normal text-plum-500'>(comma separated)</span>
              <input type='text' value={driveForm.perks} onChange={handleDriveChange('perks')} placeholder='Hybrid, Mentorship, PPO' className='input-bloom' />
            </label>
            <label className='block text-sm font-medium text-plum-700'>
              Status
              <select value={driveForm.status} onChange={handleDriveChange('status')} className='input-bloom'>
                <option value='Open'>Open</option>
                <option value='Closed'>Closed</option>
              </select>
            </label>
          </div>
          <label className='mt-4 block text-sm font-medium text-plum-700'>
            Description
            <textarea rows='4' value={driveForm.about} onChange={handleDriveChange('about')} placeholder='What will the student work on? Eligibility, rounds, etc.' className='input-bloom resize-none' />
          </label>
          <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            <button type='button' onClick={() => setIsPosting(false)} className='btn-soft'>Cancel</button>
            <button type='button' onClick={handlePostDrive} disabled={busy} className='btn-bloom'>{busy ? 'Publishing…' : 'Publish drive'}</button>
          </div>
        </Modal>
      )}

      {selectedDrive && (
        <Modal eyebrow='Drive Details' title={selectedDrive.role} onClose={() => setSelectedDrive(null)} size='max-w-xl'>
          <div className='mt-6 grid gap-4 sm:grid-cols-2'>
            <div className='rounded-3xl bg-violet-50 p-5'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-600'>Package</p>
              <p className='mt-2 text-lg font-semibold text-plum-950'>{selectedDrive.salaryPackage}</p>
            </div>
            <div className='rounded-3xl bg-indigo-50 p-5'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-500'>Location</p>
              <p className='mt-2 text-lg font-semibold text-plum-950'>{selectedDrive.location}</p>
            </div>
          </div>
          <p className='mt-6 leading-7 text-plum-700'>{selectedDrive.about || 'No description added yet.'}</p>
          {selectedDrive.perks?.length > 0 && (
            <div className='mt-4 flex flex-wrap gap-2'>{selectedDrive.perks.map((perk) => <span key={perk} className='chip'>✿ {perk}</span>)}</div>
          )}
          <div className='mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            <button type='button' onClick={() => deleteDrive(selectedDrive)} className='btn-soft border-rose-200 text-rose-600 hover:bg-rose-50'><Trash2 size={16} /> Delete</button>
            <button type='button' onClick={() => toggleDriveStatus(selectedDrive)} className='btn-bloom'>{selectedDrive.status === 'Closed' ? 'Reopen drive' : 'Close drive'}</button>
          </div>
        </Modal>
      )}

      {selectedApplication && reviewDraft && (
        <Modal eyebrow={`Applicant · ${selectedApplication.drive.role}`} title={selectedApplication.student.name} onClose={() => setSelectedApplication(null)} size='max-w-2xl'>
          <div className='mt-6 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-violet-50 to-indigo-50 p-5'>
            <Avatar name={selectedApplication.student.name} src={selectedApplication.student.profilePicture} className='h-16 w-16 text-xl' rounded='rounded-2xl' />
            <div className='min-w-0'>
              <p className='font-semibold text-plum-950'>{selectedApplication.student.headline || selectedApplication.student.course}</p>
              <p className='text-sm text-plum-700'>
                {selectedApplication.student.college || 'College not added'}
                {selectedApplication.student.graduationYear ? ` · Class of ${selectedApplication.student.graduationYear}` : ''}
              </p>
              <a href={`mailto:${selectedApplication.student.email}`} className='mt-1 inline-flex items-center gap-1 text-sm font-medium text-violet-600 hover:underline'>
                <Mail size={14} /> {selectedApplication.student.email}
              </a>
            </div>
            <div className='ml-auto'><StatusBadge status={selectedApplication.status} /></div>
          </div>

          <p className='mt-5 leading-7 text-plum-700'>{selectedApplication.student.summary || 'This student has not added a summary yet.'}</p>
          <div className='mt-4 flex flex-wrap gap-2'>
            {splitSkills(selectedApplication.student.skills).map((skill) => <span key={skill} className='chip'>{skill}</span>)}
          </div>
          {selectedApplication.student.certifications && (
            <p className='mt-3 text-sm text-plum-700'>Certifications: {selectedApplication.student.certifications}</p>
          )}

          <div className='mt-8 grid gap-4 rounded-3xl bg-white p-5 ring-1 ring-violet-100 sm:grid-cols-2'>
            <label className='block text-sm font-medium text-plum-700'>
              Stage
              <select value={reviewDraft.status} onChange={(e) => setReviewDraft((d) => ({ ...d, status: e.target.value }))} className='input-bloom'>
                {APPLICATION_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <label className='block text-sm font-medium text-plum-700'>
              Interview date &amp; time <span className='font-normal text-plum-500'>(optional)</span>
              <input type='datetime-local' value={reviewDraft.interviewAt} onChange={(e) => setReviewDraft((d) => ({ ...d, interviewAt: e.target.value }))} className='input-bloom' />
            </label>
            <label className='block text-sm font-medium text-plum-700 sm:col-span-2'>
              Note for the student <span className='font-normal text-plum-500'>(shown on their dashboard)</span>
              <input type='text' maxLength={300} value={reviewDraft.note} onChange={(e) => setReviewDraft((d) => ({ ...d, note: e.target.value }))} placeholder='e.g. Round 1 on Google Meet - link coming by email' className='input-bloom' />
            </label>
          </div>

          <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            <button type='button' onClick={() => setSelectedApplication(null)} className='btn-soft'>Cancel</button>
            <button type='button' onClick={handleReviewSave} disabled={busy} className='btn-bloom'>{busy ? 'Saving…' : 'Save changes'}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
