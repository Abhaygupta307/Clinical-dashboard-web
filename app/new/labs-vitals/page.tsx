'use client'
// TODO minimize dynamic import and reduce bundle size from each component
import dynamic from 'next/dynamic'
const LabsVitalsPage = dynamic(
  () => import('@/components/sections/labs-vitals'),
  { ssr: false }
)
function LabsVitals() {
  return (
    <>
      <LabsVitalsPage />
    </>
  )
}

export default LabsVitals
