'use client'
// TODO minimize dynamic import and reduce bundle size from each component
import dynamic from 'next/dynamic'
import { Suspense, memo } from 'react'
import Loading from '../loading'

const VisitGuide = dynamic(() => import('@/components/sections/visit-guide'), {
  ssr: false,
})

const MemoizedVisitGuide = memo(VisitGuide)

function VisitNavigator() {
  return (
    <Suspense fallback={<Loading />}>
      <MemoizedVisitGuide />
    </Suspense>
  )
}

export default VisitNavigator
