import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import CompanyCard from '../components/CompanyCard'
import Modal from '../components/Modal'
import { featuredCompanies } from '../data/showcase'
import { apiRequest } from '../services/api'
import { getStoredAuth } from '../utils/auth'

function normalizeCompany(company, index) {
  return {
    id: company._id || company.id || `company-${index}`,
    companyName: company.companyName || company.name || 'Company',
    role: company.role || 'Open Role',
    salaryPackage: company.salaryPackage || company.package || 'Negotiable',
    location: company.location || 'Remote',
    about: company.about || company.description || '',
    perks: Array.isArray(company.perks) ? company.perks : [],
    status: company.status || 'Open',
  }
}

// backend drives first, then the sample ones (skipping duplicates)
function mergeCompanies(remoteCompanies) {
  const combined = [...remoteCompanies.map(normalizeCompany), ...featuredCompanies]
  const seen = new Set()

  return combined.filter((company) => {
    const key = `${company.companyName}-${company.role}`.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const parseLpa = (text) => parseFloat(String(text).replace(/[^\d.]/g, '')) || 0

export default function Companies() {
  const [companies, setCompanies] = useState(featuredCompanies)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [showOpenOnly, setShowOpenOnly] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const auth = getStoredAuth()

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const data = await apiRequest('/company')
        setCompanies(mergeCompanies(Array.isArray(data.companies) ? data.companies : []))
      } catch {
        setCompanies(featuredCompanies)
      } finally {
        setLoading(false)
      }
    }

    loadCompanies()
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

  return (
    <div className='bg-gradient-to-b from-pink-50 via-blush to-violet-50/50 py-14 sm:py-20'>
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
              <div className='rounded-3xl bg-pink-50 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-pink-500'>Companies</p>
                <p className='mt-2 text-2xl font-bold text-plum-950'>{filteredCompanies.length}</p>
              </div>
              <div className='rounded-3xl bg-violet-50 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-violet-500'>Open Roles</p>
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
              <Search size={18} className='absolute left-5 top-1/2 -translate-y-1/2 text-pink-400' />
              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search by company, role, package or location'
                className='input-bloom mt-0 rounded-full py-4 pl-12'
              />
            </label>
            <label className='inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-plum-700'>
              <input type='checkbox' checked={showOpenOnly} onChange={(e) => setShowOpenOnly(e.target.checked)} className='h-5 w-5 accent-pink-500' />
              Open drives only
            </label>
          </div>
        </div>

        {loading && <p className='mt-8 text-plum-700'>Loading companies… 🌸</p>}

        {!loading && filteredCompanies.length === 0 && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-pink-100'>No companies match your search. Try another keyword ♡</p>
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
              onViewDetails={() => setSelectedCompany(company)}
            />
          ))}
        </div>
      </div>

      {selectedCompany && (
        <Modal eyebrow='Drive Details' title={selectedCompany.companyName} onClose={() => setSelectedCompany(null)}>
          <div className='mt-6 grid gap-4 sm:grid-cols-2'>
            <InfoTile label='Role' value={selectedCompany.role} tone='bg-pink-50 text-pink-500' />
            <InfoTile label='Package' value={selectedCompany.salaryPackage} tone='bg-violet-50 text-violet-500' />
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

          <div className='mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end'>
            {auth?.role === 'student' ? (
              <Link to='/dashboard/student' className='btn-bloom'>Track in my dashboard</Link>
            ) : !auth ? (
              <Link to='/register' className='btn-bloom'>Register to apply</Link>
            ) : null}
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
