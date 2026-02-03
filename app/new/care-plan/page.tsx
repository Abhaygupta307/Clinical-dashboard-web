'use client'
import PageTitle from '@/components/sections/_section-components/page-title'
import { useContainer } from '@/hooks/useContainer'
// TODO minimize dynamic import and reduce bundle size from each component
import dynamic from 'next/dynamic'
import { memo } from 'react'

const AdmissionHistoryPage = dynamic(
  () => import('@/components/sections/admission-history'),
  { ssr: false }
)
const AthenaOrdersPage = dynamic(
  () => import('@/components/sections/athena-orders'),
  { ssr: false }
)
const BiometricPage = dynamic(() => import('@/components/sections/biometric'), {
  ssr: false,
})
const ClinicalInterventionPage = dynamic(
  () => import('@/components/sections/clinical-intervention'),
  { ssr: false }
)
const CompletedHealthEncounters = dynamic(
  () => import('@/components/sections/completed-health-encounter'),
  { ssr: false }
)
const MedicationPage = dynamic(
  () => import('@/components/sections/medications'),
  { ssr: false }
)
const NextScheduleVisit = dynamic(
  () => import('@/components/sections/next-scheduled-visit'),
  { ssr: false }
)
const PathWayGoalsPage = dynamic(
  () => import('@/components/sections/pathway-goals'),
  { ssr: false }
)
const PatientInformation = dynamic(
  () => import('@/components/sections/patient-information'),
  { ssr: false }
)
const SocialDeterminantPage = dynamic(
  () => import('@/components/sections/social-determinant'),
  { ssr: false }
)
const MemoizedPatientInformation = memo(PatientInformation)
const MemoizedBiometricPage = memo(BiometricPage)
const MemoizedClinicalInterventionPage = memo(ClinicalInterventionPage)
const MemoizedPathWayGoalsPage = memo(PathWayGoalsPage)
const MemoizedSocialDeterminantPage = memo(SocialDeterminantPage)
const MemoizedAdmissionHistoryPage = memo(AdmissionHistoryPage)
const MemoizedMedicationPage = memo(MedicationPage)
const MemoizedAthenaOrdersPage = memo(AthenaOrdersPage)
const MemoizedCompletedHealthEncounters = memo(CompletedHealthEncounters)
const MemoizedNextScheduleVisit = memo(NextScheduleVisit)

function CarePlan() {
  const { isScrolled, handleScroll } = useContainer()
  return (
    <div
      onScroll={handleScroll}
      className="relative group flex flex-col overflow-y-scroll scroll-hide scroll-smooth"
      data-parent-scroll={isScrolled}
      style={{
        maxHeight: 'calc(100vh - var(--patient-banner-height))',
      }}
    >
      <PageTitle title="Care Plan" />
      <div className="flex flex-col gap-4">
        <MemoizedPatientInformation />
        <MemoizedBiometricPage />
        <MemoizedClinicalInterventionPage />
        <MemoizedPathWayGoalsPage />
        <MemoizedSocialDeterminantPage />
        <MemoizedAdmissionHistoryPage />
        <MemoizedMedicationPage />
        <MemoizedAthenaOrdersPage />
        <MemoizedCompletedHealthEncounters />
        <MemoizedNextScheduleVisit />
      </div>
    </div>
  )
}

export default CarePlan
