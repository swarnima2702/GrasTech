import { useEffect } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import StudentRegistration from './pages/StudentRegistration'
import Companies from './pages/Companies'
import Students from './pages/Students'
import StudentDashboard from './pages/StudentDashboard'
import CompanyDashboard from './pages/CompanyDashboard'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import { getStoredAuth } from './utils/auth'

function ProtectedRoute({ children, requireRole }) {
  const auth = getStoredAuth()
  if (!auth) return <Navigate to='/login' replace />
  if (requireRole && auth.role !== requireRole) return <Navigate to='/' replace />
  return children
}

// scroll to top whenever the page changes
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main className='min-h-[calc(100vh-200px)]'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/companies' element={<Companies />} />
          <Route path='/students' element={<Students />} />
          <Route path='/about' element={<About />} />
          <Route path='/contact' element={<Contact />} />
          <Route path='/register' element={<StudentRegistration />} />
          <Route path='/login' element={<Login />} />
          <Route path='/dashboard/student' element={<ProtectedRoute requireRole='student'><StudentDashboard /></ProtectedRoute>} />
          <Route path='/dashboard/company' element={<ProtectedRoute requireRole='company'><CompanyDashboard /></ProtectedRoute>} />
          <Route path='*' element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default App
