'use client'
// // TODO minimize dynamic import and reduce bundle size from each component
import dynamic from 'next/dynamic'
const MedicationListPage = dynamic(
  () => import('@/components/sections/medication-list'),
  { ssr: false } // Show loading component while the page is being loaded
)

function Medication() {
  return <MedicationListPage />
}

export default Medication
