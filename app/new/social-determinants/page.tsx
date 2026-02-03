'use client'
import dynamic from 'next/dynamic'
const SocialDeterminantsPage = dynamic(
  () => import('@/components/social-determinants'),
  { ssr: false }
)

function SocialDeterminants() {
  return (
    <>
      <SocialDeterminantsPage />
    </>
  )
}

export default SocialDeterminants
