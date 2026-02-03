'use client'
import AdmissionHistoryPage from '@/components/sections/admission-history'
import BiometricPage from '@/components/sections/biometric'
import GapsToClose from '@/components/sections/care-gaps'
import NextScheduleVisit from '@/components/sections/next-scheduled-visit'
import TaskOpen from '@/components/sections/open-tasks'
import PatientInformation from '@/components/sections/patient-information'
import { memo, Suspense, useState } from 'react'
import Loading from './loading'
import PageTitle from '@/components/sections/_section-components/page-title'
import { useContainer } from '@/hooks/useContainer'
import PatientConsent from '@/components/sections/patient-consent'
import ClinicianSafety from '@/components/clinician-safety'
import CignaConfirmationPage from '@/components/pages/cigna-confirmation'
import { Card } from '@/components/ui/card'
import { cn } from '@/libs/utils'

// TODO minimize dynamic import and reduce bundle size from each component
// import dynamic from 'next/dynamic'
// const AdmissionHistoryPage = dynamic(
//   () => import('@/components/sections/admission-history'),
//   { ssr: false }
// )
// const BiometricPage = dynamic(() => import('@/components/sections/biometric'), {
//   ssr: false,
// })
// const GapsToClose = dynamic(() => import('@/components/sections/care-gaps'), {
//   ssr: false,
// })
// const NextScheduleVisit = dynamic(
//   () => import('@/components/sections/next-scheduled-visit'),
//   { ssr: false }
// )
// const TaskOpen = dynamic(() => import('@/components/sections/open-tasks'), {
//   ssr: false,
// })
// const PatientInformation = dynamic(
//   () => import('@/components/sections/patient-information'),
//   { ssr: false }
// )
const MemoizedPatientInformation = memo(PatientInformation)
const MemoizedBiometricPage = memo(BiometricPage)
const MemoizedAdmissionHistoryPage = memo(AdmissionHistoryPage)
const MemoizedNextScheduleVisit = memo(NextScheduleVisit)
const MemoizedTaskOpen = memo(TaskOpen)
const MemoizedGapsToClose = memo(GapsToClose)
const MemoizedClinicianSafety = memo(ClinicianSafety)
const MemoizedPatientConsent = memo(PatientConsent)
const MemoizedCignaConfirmationPage = memo(CignaConfirmationPage)

const NotificationCard = () => {
  const [showCignaBanner, setShowCignaBanner] = useState(false)
  const [showPatientConsent, setShowPatientConsent] = useState(false)
  const [showClinicianSafety, setShowClinicianSafety] = useState(false)

  const isVisible = showCignaBanner || showPatientConsent || showClinicianSafety

  return (
    <Card
      className={cn(
        'px-6 py-4 space-y-4',
        isVisible ? 'block' : 'absolute pointer-events-none opacity-0'
      )}
    >
      <MemoizedCignaConfirmationPage onVisibilityChange={setShowCignaBanner} />
      <MemoizedPatientConsent onVisibilityChange={setShowPatientConsent} />
      <MemoizedClinicianSafety onVisibilityChange={setShowClinicianSafety} />
    </Card>
  )
}

function Page() {
  const { isScrolled, handleScroll } = useContainer()

  return (
    <Suspense fallback={<Loading />}>
      <div
        onScroll={handleScroll}
        className="relative group flex flex-col overflow-y-scroll scroll-hide scroll-smooth"
        data-parent-scroll={isScrolled}
        style={{
          maxHeight: 'calc(100vh - var(--patient-banner-height))',
        }}
      >
        <PageTitle title="Dashboard" />
        <div className="flex flex-col gap-4">
          <NotificationCard />
          <MemoizedPatientInformation />
          <MemoizedBiometricPage />
          <MemoizedTaskOpen />
          <MemoizedGapsToClose />
          <MemoizedAdmissionHistoryPage />
          <MemoizedNextScheduleVisit />
        </div>
      </div>
    </Suspense>
  )
}

export default Page
