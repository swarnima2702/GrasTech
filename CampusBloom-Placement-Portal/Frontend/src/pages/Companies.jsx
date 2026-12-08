import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import CompanyCard from '../components/CompanyCard'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import { StatusBadge } from '../components/DashboardBits'
import { apiRequest } from '../services/api'
import { getStoredAuth } from '../utils/auth'
import { parseLpa } from '../utils/format'
import { driveIdOf } from '../utils/applications'

function normalizeCompany(company) {
  return {
    id: company._id,
    companyName: company.companyName || 'Company',
    role: company.role || 'Open Role',
    salaryPackage: company.salaryPackage || 'Negotiable',
    location: company.location || 'Remote',
    about: company.about || '',
    perks: Array.isArray(company.perks) ? company.perks : [],
    status: company.status || 'Open',
  }
}

// admins log in on the Student tab, but only real students can apply
const isStudentAccount = (auth) => auth?.role === 'student' && auth.user?.role !== 'admin'

export default function Companies() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [showOpenOnly, setShowOpenOnly] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [myApplications, setMyApplications] = useState({}) // driveId -> status
  const [applying, setApplying] = useState(false)
  const [applyStatus, setApplyStatus] = useState(null)
  const auth = getStoredAuth()
  const isStudent = isStudentAccount(auth)

  useEffect(() => {
    apiRequest('/company')
      .then((data) => setCompanies((data.companies || []).map(normalizeCompany)))
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false))

    if (isStudentAccount(getStoredAuth())) {
      apiRequest('/student/applications')
        .then((data) => {
          const byDrive = {}
          for (const application of data.applications || []) byDrive[driveIdOf(application)] = application.status
          setMyApplications(byDrive)
        })
        .catch(() => {})
    }
  }, [])

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      if (showOpenOnly && company.status === 'Closed') return false
      return [company.companyName, company.role, company.location, company.salaryPackage, company.about, ...(company.perks || [])]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase())
    })
  }, [companies, query, showOpenOnly])

  const openRoles = filteredCompanies.filter((company) => company.status !== 'Closed').length
  const packages = filteredCompanies.map((company) => parseLpa(company.salaryPackage)).filter(Boolean)
  const packageRange = packages.length ? `${Math.min(...packages)} - ${Math.max(...packages)} LPA` : '-'

  const openCompany = (company) => {
    setApplyStatus(null)
    setSelectedCompany(company)
  }

  const handleApply = async () => {
    setApplying(true)
    setApplyStatus(null)
    try {
      const data = await apiRequest('/student/applications', {
        method: 'POST',
        body: JSON.stringify({ driveId: selectedCompany.id }),
      })
      setMyApplications((current) => ({ ...current, [selectedCompany.id]: data.application.status }))
      setApplyStatus({ type: 'success', message: data.message })
    } catch (error) {
      setApplyStatus({ type: 'error', message: error.message })
    } finally {
      setApplying(false)
    }
  }

  const selectedApplication = selectedCompany ? myApplications[selectedCompany.id] : null

  return (
    <div className='bg-gradient-to-b from-violet-50 via-blush to-indigo-50/50 py-14 sm:py-20'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6'>
        <div className='card-bloom p-6 sm:p-10'>
          <div className='flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <p className='eyebrow'>Company Directory</p>
              <h1 className='mt-4 text-3xl font-bold text-plum-950 sm:text-4xl'>
                Find companies that <span className='script-accent text-4xl sm:text-5xl'>fit</span> you.
              </h1>
              <p className='mt-4 leading-7 text-plum-700'>
                Search by company, role, package or city. Tap any card to see the full drive details.
              </p>
            </div>

            <div className='grid grid-cols-3 gap-3 lg:min-w-[440px]'>
              <div className='rounded-3xl bg-violet-50 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-violet-600'>Drives</p>
                <p className='mt-2 text-2xl font-bold text-plum-950'>{filteredCompanies.length}</p>
              </div>
              <div className='rounded-3xl bg-indigo-50 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-500'>Open Roles</p>
                <p className='mt-2 text-2xl font-bold text-plum-950'>{openRoles}</p>
              </div>
              <div className='rounded-3xl bg-orange-50 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-orange-500'>Packages</p>
                <p className='mt-2 text-base font-bold text-plum-950 sm:text-lg'>{packageRange}</p>
              </div>
            </div>
          </div>

          <div className='mt-8 flex flex-col gap-4 sm:flex-row sm:items-center'>
            <label className='relative block w-full max-w-2xl'>
              <Search size={18} className='absolute left-5 top-1/2 -translate-y-1/2 text-violet-400' />
              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search by company, role, package or location'
                className='input-bloom mt-0 rounded-full py-4 pl-12'
              />
            </label>
            <label className='inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-plum-700'>
              <input type='checkbox' checked={showOpenOnly} onChange={(e) => setShowOpenOnly(e.target.checked)} className='h-5 w-5 accent-violet-500' />
              Open drives only
            </label>
          </div>
        </div>

        {loading && <p className='mt-8 text-plum-700'>Loading companies… 🌸</p>}

        {!loading && loadError && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>Couldn't load drives: {loadError}</p>
        )}

        {!loading && !loadError && companies.length === 0 && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>No drives have been posted yet. Check back soon ♡</p>
        )}

        {!loading && companies.length > 0 && filteredCompanies.length === 0 && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>No drives match your search. Try another keyword ♡</p>
        )}

        <div className='mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3'>
          {filteredCompanies.map((company) => (
            <CompanyCard
              key={company.id}
              name={company.companyName}
              role={company.role}
              salaryPackage={company.salaryPackage}
              location={company.location}
              about={company.about}
              perks={company.perks}
              status={company.status}
              badge={myApplications[company.id] ? `✓ ${myApplications[company.id]}` : undefined}
              actionLabel={isStudent && company.status !== 'Closed' && !myApplications[company.id] ? 'View & Apply' : 'View Details'}
              onViewDetails={() => openCompany(company)}
            />
          ))}
        </div>
      </div>

      {selectedCompany && (
        <Modal eyebrow='Drive Details' title={selectedCompany.companyName} onClose={() => setSelectedCompany(null)}>
          <div className='mt-6 grid gap-4 sm:grid-cols-2'>
            <InfoTile label='Role' value={selectedCompany.role} tone='bg-violet-50 text-violet-600' />
            <InfoTile label='Package' value={selectedCompany.salaryPackage} tone='bg-indigo-50 text-indigo-500' />
            <InfoTile label='Location' value={selectedCompany.location} tone='bg-orange-50 text-orange-500' />
            <InfoTile label='Status' value={selectedCompany.status === 'Closed' ? 'Applications closed' : 'Accepting applications'} tone='bg-emerald-50 text-emerald-600' />
          </div>

          <p className='mt-6 leading-7 text-plum-700'>
            {selectedCompany.about || 'A curated campus opportunity shared by the placement cell.'}
          </p>

          {selectedCompany.perks?.length > 0 && (
            <div className='mt-5 flex flex-wrap gap-2'>
              {selectedCompany.perks.map((perk) => <span key={perk} className='chip'>✿ {perk}</span>)}
            </div>
          )}

          {isStudent && selectedApplication && (
            <p className='mt-5 flex items-center gap-2 text-sm font-medium text-plum-700'>Your application: <StatusBadge status={selectedApplication} /></p>
          )}

          <Alert status={applyStatus} className='mt-6' />

          <div className='mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            {isStudent && selectedApplication && (
              <Link to='/dashboard/student' className='btn-bloom'>Track in my dashboard</Link>
            )}
            {isStudent && !selectedApplication && selectedCompany.status !== 'Closed' && (
              <button type='button' onClick={handleApply} disabled={applying} className='btn-bloom'>
                {applying ? 'Applying…' : 'Apply now'}
              </button>
            )}
            {!auth && selectedCompany.status !== 'Closed' && (
              <Link to='/login' className='btn-bloom'>Log in to apply</Link>
            )}
            <button type='button' onClick={() => setSelectedCompany(null)} className='btn-soft'>Close</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function InfoTile({ label, value, tone }) {
  const [bg, text] = tone.split(' ')
  return (
    <div className={`rounded-3xl p-5 ${bg}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${text}`}>{label}</p>
      <p className='mt-2 text-lg font-semibold text-plum-950'>{value}</p>
    </div>
  )
}
