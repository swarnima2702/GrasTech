import { useEffect, useMemo, useState } from 'react'
import { Award, GraduationCap, MapPin, Search } from 'lucide-react'
import StudentCard from '../components/StudentCard'
import Modal from '../components/Modal'
import Avatar from '../components/Avatar'
import { apiRequest } from '../services/api'
import { splitSkills } from '../utils/format'

function normalizeStudent(student) {
  return {
    id: student._id,
    name: student.name || 'Student',
    course: student.course || 'Course not added',
    skills: student.skills || '',
    college: student.college || 'College not added',
    location: student.location || '',
    image: student.profilePicture || student.image || '',
    headline: student.headline || '',
    summary: student.summary || '',
    graduationYear: student.graduationYear || '',
    certifications: student.certifications || '',
  }
}

export default function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const data = await apiRequest('/student')
        setStudents((Array.isArray(data.student) ? data.student : []).map(normalizeStudent))
      } catch (error) {
        setLoadError(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadStudents()
  }, [])

  const filteredStudents = useMemo(() => {
    return students.filter((student) =>
      [student.name, student.course, student.skills, student.college, student.location, student.summary]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
  }, [students, query])

  const uniqueSkills = new Set(filteredStudents.flatMap((student) => splitSkills(student.skills).map((s) => s.toLowerCase()))).size
  const collegeCount = new Set(filteredStudents.map((student) => student.college.toLowerCase()).filter((college) => college !== 'college not added')).size

  return (
    <div className='py-14 sm:py-20'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6'>
        <div className='rounded-[32px] bg-gradient-to-r from-violet-100 via-indigo-50 to-indigo-100 p-6 shadow-xl shadow-violet-100/60 sm:p-10'>
          <div className='flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <p className='eyebrow'>Student Directory</p>
              <h1 className='mt-4 text-3xl font-bold text-plum-950 sm:text-4xl'>
                Meet our <span className='script-accent text-4xl sm:text-5xl'>brilliant</span> students.
              </h1>
              <p className='mt-4 leading-7 text-plum-700'>
                Browse the talent pool, search by skills or college, and open any profile for a fuller placement summary.
              </p>
            </div>

            <div className='grid grid-cols-3 gap-3 lg:min-w-[420px]'>
              <div className='rounded-3xl bg-white/80 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-violet-600'>Profiles</p>
                <p className='mt-2 text-2xl font-bold text-plum-950'>{filteredStudents.length}</p>
              </div>
              <div className='rounded-3xl bg-white/80 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-500'>Skills</p>
                <p className='mt-2 text-2xl font-bold text-plum-950'>{uniqueSkills}</p>
              </div>
              <div className='rounded-3xl bg-white/80 p-4'>
                <p className='text-[11px] font-semibold uppercase tracking-[0.15em] text-orange-500'>Colleges</p>
                <p className='mt-2 text-2xl font-bold text-plum-950'>{collegeCount}</p>
              </div>
            </div>
          </div>

          <label className='relative mt-8 block max-w-2xl'>
            <Search size={18} className='absolute left-5 top-1/2 -translate-y-1/2 text-violet-400' />
            <input
              type='text'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search by name, course, college or skills'
              className='input-bloom mt-0 rounded-full bg-white py-4 pl-12'
            />
          </label>
        </div>

        {loading && <p className='mt-8 text-plum-700'>Loading students… 🌸</p>}

        {!loading && loadError && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>Couldn't load students: {loadError}</p>
        )}

        {!loading && !loadError && students.length === 0 && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>No students have registered yet. Be the first ♡</p>
        )}

        {!loading && students.length > 0 && filteredStudents.length === 0 && (
          <p className='mt-8 rounded-3xl bg-white p-6 text-center text-plum-700 ring-1 ring-violet-100'>No student profiles match your search. Try another keyword ♡</p>
        )}

        <div className='mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3'>
          {filteredStudents.map((student) => (
            <StudentCard key={student.id} student={student} onViewProfile={() => setSelectedStudent(student)} />
          ))}
        </div>
      </div>

      {selectedStudent && (
        <Modal eyebrow='Student Profile' title={selectedStudent.name} onClose={() => setSelectedStudent(null)}>
          <div className='mt-6 flex flex-col gap-5 rounded-3xl bg-gradient-to-r from-violet-50 to-indigo-50 p-5 sm:flex-row sm:items-center'>
            <Avatar name={selectedStudent.name} src={selectedStudent.image} className='h-20 w-20 text-2xl' rounded='rounded-2xl' />
            <div>
              <p className='font-semibold text-violet-600'>{selectedStudent.headline || selectedStudent.course}</p>
              <p className='mt-1 leading-7 text-plum-700'>
                {selectedStudent.summary || 'A placement-ready student with curated skills and project experience.'}
              </p>
            </div>
          </div>

          <div className='mt-5 grid gap-4 sm:grid-cols-2'>
            <div className='rounded-3xl bg-violet-50 p-5'>
              <p className='flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-600'><GraduationCap size={14} /> College</p>
              <p className='mt-2 text-lg font-semibold text-plum-950'>{selectedStudent.college}</p>
            </div>
            <div className='rounded-3xl bg-indigo-50 p-5'>
              <p className='flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-500'><MapPin size={14} /> Location</p>
              <p className='mt-2 text-lg font-semibold text-plum-950'>{selectedStudent.location || 'Campus'}</p>
            </div>
            {(selectedStudent.graduationYear || selectedStudent.certifications) && (
              <div className='rounded-3xl bg-orange-50 p-5 sm:col-span-2'>
                <p className='flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-500'><Award size={14} /> Education</p>
                {selectedStudent.graduationYear && <p className='mt-2 font-semibold text-plum-950'>Graduating in {selectedStudent.graduationYear}</p>}
                {selectedStudent.certifications && <p className='mt-1 text-sm text-plum-700'>Certifications: {selectedStudent.certifications}</p>}
              </div>
            )}
          </div>

          <div className='mt-6 flex flex-wrap gap-2'>
            {splitSkills(selectedStudent.skills).map((skill) => (
              <span key={skill} className='chip'>{skill}</span>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
