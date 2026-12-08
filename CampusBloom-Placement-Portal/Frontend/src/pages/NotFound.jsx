import { Link } from 'react-router-dom'
import { Flower } from '../components/Blossom'

export default function NotFound() {
  return (
    <div className='flex flex-col items-center px-6 py-24 text-center'>
      <Flower className='h-24 w-24 animate-float' />
      <p className='mt-6 font-script text-6xl font-bold text-violet-600'>Oops!</p>
      <h1 className='mt-3 text-2xl font-bold text-plum-950'>This page hasn't bloomed yet.</h1>
      <p className='mt-3 max-w-md text-plum-700'>The page you're looking for doesn't exist or was moved.</p>
      <Link to='/' className='btn-bloom mt-8'>Back to Home</Link>
    </div>
  )
}
