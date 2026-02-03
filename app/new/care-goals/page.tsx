'use client'
// TODO minimize dynamic import and reduce bundle size from each component
import dynamic from 'next/dynamic'
const CareGoalsPage = dynamic(
  () => import('@/components/sections/care-goals'),
  { ssr: false }
)

function CareGoals() {
  return (
    <>
      <CareGoalsPage />
    </>
  )
}

export default CareGoals
