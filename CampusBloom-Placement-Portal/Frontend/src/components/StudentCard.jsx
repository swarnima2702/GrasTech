import { useNavigate } from 'react-router-dom'
import { GraduationCap, MapPin } from 'lucide-react'
import Avatar from './Avatar'
import { splitSkills } from '../utils/format'

export default function StudentCard({ student, onViewProfile }) {
  const navigate = useNavigate()
  const handleViewProfile = onViewProfile || (() => navigate('/students'))

  return (
    <div className='card-bloom relative flex h-full flex-col overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-200/60'>
      <div className='absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-violet-100 via-indigo-50 to-indigo-100' />

      <div className='relative mt-6 flex flex-col items-center text-center'>
        <div className='rounded-full bg-gradient-to-br from-violet-400 to-indigo-300 p-1 shadow-lg shadow-violet-200'>
          <Avatar name={student.name} src={student.image} className='h-24 w-24 border-4 border-white text-2xl' />
        </div>
        <h2 className='mt-4 text-xl font-bold text-plum-950'>{student.name}</h2>
        <p className='mt-1 font-medium text-violet-600'>{student.course}</p>
      </div>

      <div className='mt-5 space-y-2 text-sm text-plum-700'>
        <p className='flex items-center gap-2'><GraduationCap size={16} className='text-violet-400' /> {student.college}</p>
        {student.location && <p className='flex items-center gap-2'><MapPin size={16} className='text-violet-400' /> {student.location}</p>}
      </div>

      <div className='mt-5 flex flex-wrap gap-2'>
        {splitSkills(student.skills).slice(0, 4).map((skill) => (
          <span key={skill} className='chip'>{skill}</span>
        ))}
      </div>

      <div className='mt-auto pt-6'>
        <button type='button' onClick={handleViewProfile} className='btn-soft w-full'>
          View Profile
        </button>
      </div>
    </div>
  )
}
