import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import SpaceShowcase from './components/SpaceShowcase'
import MembershipEnquirySection from './components/MembershipEnquirySection'
import LocationFooter from './components/LocationFooter'
import ProgressiveEnquiryModal from './components/ProgressiveEnquiryModal'
import AdminPanel from './components/AdminPanel'

function isAdminPath() {
  return window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/admin2026'
}

export default function App() {
  const [enquiryType, setEnquiryType] = useState('plans')
  const [modalOpen, setModalOpen] = useState(false)
  const [enquiryMode, setEnquiryMode] = useState('plans')
  const [onAdminRoute, setOnAdminRoute] = useState(isAdminPath)

  useEffect(() => {
    const syncRoute = () => setOnAdminRoute(isAdminPath())
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  if (onAdminRoute) {
    return <AdminPanel />
  }

  const handleOpenEnquiry = (type = 'plans') => {
    setEnquiryType(type)
    const section = document.getElementById('membership-access')
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' })
    }
    const handleOpenEnquiry = (mode = 'plans') => {
      setEnquiryMode(mode)
      setModalOpen(true)
    }

    return (
      <div className="min-h-screen bg-black text-white">
        <Navbar onUnlockPlans={handleOpenEnquiry} />
        <Navbar onOpenEnquiry={handleOpenEnquiry} />
        <main>
          <Hero onOpenEnquiry={handleOpenEnquiry} />
          <SpaceShowcase />
          <MembershipEnquirySection
            enquiryType={enquiryType}
            setEnquiryType={setEnquiryType}
          />
          <MembershipEnquirySection onOpenEnquiry={handleOpenEnquiry} />
        </main>
        <LocationFooter />
        <ProgressiveEnquiryModal
          isOpen={modalOpen}
          mode={enquiryMode}
          onClose={() => setModalOpen(false)}
        />
      </div>
    )
  }
