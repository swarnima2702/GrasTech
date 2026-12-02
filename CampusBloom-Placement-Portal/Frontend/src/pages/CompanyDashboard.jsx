import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Briefcase, Clock3, Eye, MapPin, PencilLine, Plus, Star, Trash2, UserCheck, Users } from 'lucide-react'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { Panel, ProgressBar, StatCard, StatusBadge, Tabs } from '../components/DashboardBits'
import { featuredStudents } from '../data/showcase'
import { apiRequest } from '../services/api'
import { getStoredAuth, updateStoredUser } from '../utils/auth'
import { splitSkills, timeAgo } from '../utils/format'

const TABS = ['overview', 'drives', 'candidates', 'analytics']
const PIPELINE = ['Reviewing', 'Interview', 'Offered']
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

// registered students become the candidate pool (with a demo hiring stage)
function toCandidates(students) {
  return students.slice(0, 8).map((student, index) => ({
    id: student._id || student.id,
    name: student.name,
    course: student.course,
    college: student.college || 'College not added',
    skills: student.skills,
    summary: student.summary,
    image: student.profilePicture || student.image || '',
    status: PIPELINE[index % PIPELINE.length],
    rating: (4.2 + ((index * 3) % 8) / 10).toFixed(1),
  }))
}

export default function CompanyDashboard() {
  const [profile, setProfile] = useState(() => buildProfile(getStoredAuth()?.user))
  const [profileDraft, setProfileDraft] = useState(profile)
  const [activeTab, setActiveTab] = useState('overview')
  const [drives, setDrives] = useState([])
  const [loadingDrives, setLoadingDrives] = useState(true)
  const [candidates, setCandidates] = useState(() => toCandidates(featuredStudents))
  const [isEditing, setIsEditing] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const [driveForm, setDriveForm] = useState(emptyDrive)
  const [selectedDrive, setSelectedDrive] = useState(null)
  const [selectedCandidate, setSelectedCandidate] = useState(null)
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

    apiRequest('/student')
      .then((data) => {
        const real = Array.isArray(data.student) ? data.student : []
        setCandidates(toCandidates([...real, ...featuredStudents]))
      })
      .catch(() => {})
  }, [])

  const openDrives = useMemo(() => drives.filter((drive) => drive.status !== 'Closed'), [drives])
  const offered = candidates.filter((candidate) => candidate.status === 'Offered').length
  const openShare = drives.length ? Math.round((openDrives.length / drives.length) * 100) : 0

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
      setSelectedDrive(null)
      setMessage({ type: 'success', text: 'Drive deleted.' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  const renderDriveRow = (drive) => (
    <div key={drive._id} className='flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-pink-100 transition hover:shadow-md hover:shadow-pink-100 sm:flex-row sm:items-center sm:justify-between'>
      <div>
        <div className='flex flex-wrap items-center gap-3'>
          <h3 className='text-lg font-semibold text-plum-950'>{drive.role}</h3>
          <StatusBadge status={drive.status || 'Open'} />
        </div>
        <p className='mt-1 flex flex-wrap items-center gap-x-3 text-sm text-plum-700'>
          <span>{drive.salaryPackage}</span>
          <span className='inline-flex items-center gap-1'><MapPin size={13} /> {drive.location}</span>
          <span className='text-plum-500'>Posted {timeAgo(drive.createdAt)}</span>
        </p>
      </div>
      <div className='flex flex-wrap gap-2'>
        <button type='button' onClick={() => setSelectedDrive(drive)} className='btn-ghost'><Eye size={15} /> Details</button>
        <button type='button' onClick={() => toggleDriveStatus(drive)} className='btn-ghost'>{drive.status === 'Closed' ? 'Reopen' : 'Close'}</button>
        <button type='button' onClick={() => deleteDrive(drive)} className='btn-ghost text-rose-600 hover:bg-rose-50' aria-label={`Delete ${drive.role}`}><Trash2 size={15} /></button>
      </div>
    </div>
  )

  const renderCandidateRow = (candidate) => (
    <div key={candidate.id} className='flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-pink-100 sm:flex-row sm:items-center sm:justify-between'>
      <div className='flex items-center gap-4'>
        <Avatar name={candidate.name} src={candidate.image} className='h-12 w-12 text-lg' />
        <div>
          <h3 className='font-semibold text-plum-950'>{candidate.name}</h3>
          <p className='text-sm text-plum-700'>{candidate.course} · {candidate.college}</p>
        </div>
      </div>
      <div className='flex items-center gap-3'>
        <span className='inline-flex items-center gap-1 text-sm font-semibold text-plum-700'><Star size={14} className='fill-amber-300 text-amber-400' /> {candidate.rating}</span>
        <StatusBadge status={candidate.status} />
        <button type='button' onClick={() => setSelectedCandidate(candidate)} className='btn-ghost'>View</button>
      </div>
    </div>
  )

  return (
    <div className='bg-gradient-to-b from-violet-50 via-pink-50 to-blush py-8 sm:py-12'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6'>
        {/* header */}
        <div className='card-bloom relative overflow-hidden p-6 sm:p-8 lg:p-10'>
          <div className='absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-violet-200 via-pink-100 to-rose-200 sm:h-28' />
          <div className='relative flex flex-col gap-6 pt-8 lg:flex-row lg:items-end lg:justify-between'>
            <div className='flex flex-col gap-5 sm:flex-row sm:items-end'>
              <div className='w-fit rounded-[28px] bg-white p-1.5 shadow-lg shadow-violet-200'>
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
              <StatCard label='Candidates' value={candidates.length} icon={Users} tone='violet' />
              <StatCard label='Offers Made' value={offered} icon={UserCheck} tone='mint' />
              <StatCard label='Avg. Time to Hire' value='16 days' icon={Clock3} tone='peach' />
            </div>

            <Panel>
              <div className='flex items-center justify-between gap-4'>
                <h2 className='text-xl font-bold text-plum-950'>Active Drives</h2>
                <button type='button' onClick={() => setIsPosting(true)} className='btn-ghost'><Plus size={15} /> New</button>
              </div>
              <div className='mt-5 space-y-3'>
                {loadingDrives && <p className='text-plum-500'>Loading your drives…</p>}
                {!loadingDrives && openDrives.length === 0 && (
                  <div className='rounded-3xl border-2 border-dashed border-pink-200 p-8 text-center'>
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
                <h2 className='text-xl font-bold text-plum-950'>Recent Candidates</h2>
                <button type='button' onClick={() => setActiveTab('candidates')} className='text-sm font-semibold text-pink-600 hover:underline'>See all</button>
              </div>
              <div className='mt-5 space-y-3'>
                {candidates.slice(0, 4).map(renderCandidateRow)}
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

        {activeTab === 'candidates' && (
          <Panel>
            <h2 className='text-xl font-bold text-plum-950'>Candidate Pool</h2>
            <p className='mt-1 text-sm text-plum-500'>Students registered on CampusBloom. Hiring stages shown here are demo values.</p>
            <div className='mt-6 grid gap-5 md:grid-cols-2'>
              {candidates.map((candidate) => (
                <div key={candidate.id} className='rounded-3xl bg-gradient-to-br from-pink-50 to-violet-50 p-6 ring-1 ring-pink-100'>
                  <div className='flex items-center gap-4'>
                    <Avatar name={candidate.name} src={candidate.image} className='h-14 w-14 text-xl' rounded='rounded-2xl' />
                    <div className='min-w-0'>
                      <h3 className='truncate font-semibold text-plum-950'>{candidate.name}</h3>
                      <p className='truncate text-sm text-plum-700'>{candidate.course}</p>
                    </div>
                    <div className='ml-auto'><StatusBadge status={candidate.status} /></div>
                  </div>
                  <div className='mt-4 flex flex-wrap gap-2'>
                    {splitSkills(candidate.skills).slice(0, 4).map((skill) => <span key={skill} className='chip bg-white'>{skill}</span>)}
                  </div>
                  <button type='button' onClick={() => setSelectedCandidate(candidate)} className='btn-soft mt-5 w-full'>View Profile</button>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'analytics' && (
          <Panel>
            <h2 className='flex items-center gap-2 text-xl font-bold text-plum-950'><BarChart3 size={20} className='text-pink-500' /> Recruitment Analytics</h2>
            <div className='mt-6 grid gap-5 lg:grid-cols-3'>
              <div className='rounded-3xl bg-pink-50/70 p-6 ring-1 ring-pink-100'>
                <p className='text-sm font-semibold text-plum-700'>Profile views this month</p>
                <p className='mt-3 text-4xl font-bold text-plum-950'>1,240</p>
                <p className='mt-1 text-sm text-emerald-600'>▲ 18% vs last month</p>
              </div>
              <div className='rounded-3xl bg-violet-50/70 p-6 ring-1 ring-violet-100'>
                <p className='text-sm font-semibold text-plum-700'>Offer acceptance rate</p>
                <p className='mt-3 text-4xl font-bold text-plum-950'>72%</p>
                <ProgressBar value={72} className='mt-4 h-3' />
              </div>
              <div className='rounded-3xl bg-orange-50/70 p-6 ring-1 ring-orange-100'>
                <p className='text-sm font-semibold text-plum-700'>Drives open right now</p>
                <p className='mt-3 text-4xl font-bold text-plum-950'>{openDrives.length}<span className='text-xl text-plum-500'> / {drives.length}</span></p>
                <ProgressBar value={openShare} className='mt-4 h-3' />
              </div>
            </div>

            <h3 className='mt-10 font-semibold text-plum-950'>Hiring pipeline</h3>
            <div className='mt-4 space-y-4'>
              {PIPELINE.map((stage) => {
                const count = candidates.filter((candidate) => candidate.status === stage).length
                const percent = candidates.length ? Math.round((count / candidates.length) * 100) : 0
                return (
                  <div key={stage}>
                    <div className='mb-2 flex justify-between text-sm'>
                      <span className='font-medium text-plum-700'>{stage}</span>
                      <span className='font-semibold text-plum-950'>{count} candidates</span>
                    </div>
                    <ProgressBar value={percent} className='h-3' />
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
            <div className='rounded-3xl bg-pink-50 p-5'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-pink-500'>Package</p>
              <p className='mt-2 text-lg font-semibold text-plum-950'>{selectedDrive.salaryPackage}</p>
            </div>
            <div className='rounded-3xl bg-violet-50 p-5'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-500'>Location</p>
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

      {selectedCandidate && (
        <Modal eyebrow='Candidate Profile' title={selectedCandidate.name} onClose={() => setSelectedCandidate(null)} size='max-w-xl'>
          <div className='mt-6 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-pink-50 to-violet-50 p-5'>
            <Avatar name={selectedCandidate.name} src={selectedCandidate.image} className='h-16 w-16 text-xl' rounded='rounded-2xl' />
            <div>
              <p className='font-semibold text-plum-950'>{selectedCandidate.course}</p>
              <p className='text-sm text-plum-700'>{selectedCandidate.college}</p>
            </div>
            <div className='ml-auto'><StatusBadge status={selectedCandidate.status} /></div>
          </div>
          <p className='mt-5 leading-7 text-plum-700'>{selectedCandidate.summary || 'This student has not added a summary yet.'}</p>
          <div className='mt-4 flex flex-wrap gap-2'>
            {splitSkills(selectedCandidate.skills).map((skill) => <span key={skill} className='chip'>{skill}</span>)}
          </div>
          <p className='mt-5 inline-flex items-center gap-1 text-sm font-semibold text-plum-700'><Star size={15} className='fill-amber-300 text-amber-400' /> Interview rating {selectedCandidate.rating} / 5</p>
        </Modal>
      )}
    </div>
  )
}
