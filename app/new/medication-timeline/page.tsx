'use client'
// TODO minimize dynamic import and reduce bundle size from each component
import dynamic from 'next/dynamic'
const MedicationTimelinePage = dynamic(
  () => import('@/components/sections/medication-timeline'),
  { ssr: false }
)

function MedicationTimeline() {
  return <MedicationTimelinePage />
}

export default MedicationTimeline
