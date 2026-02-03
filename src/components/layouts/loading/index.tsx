'use client'
import { cn } from '@/libs/utils'
import { useState, useEffect } from 'react'

function LoadingBar({ show }: { show: boolean }) {
  const [loading, setLoading] = useState(0)

  useEffect(() => {
    setLoading(9)
    const load = setInterval(() => {
      setLoading((old) => Math.min(99, old + 10))
    }, 300)

    return () => clearInterval(load)
  }, [])

  if (!show) return null

  return (
    <div>
      <div
        data-testid={'loading'}
        className="fixed z-10 w-screen left-0 md:-mt-2 lg:mt-0 big:lg:-mt-3 big:-mt-6 big:md:-mt-8"
      >
        <div
          className={cn([
            'h-1 bg-dark-green dark:bg-light-mint w-0 transition-all ease-in duration-300',
          ])}
          style={{ width: `${loading}%` }}
        ></div>
      </div>
      <div className="flex-1 pt-4 px-4 max-w-[1148px] w-full mx-auto z-1">
        <div role="status" className="w-full animate-pulse">
          <div className="h-[250px] bg-light-warm-grey rounded-md dark:bg-gray-700 w-full"></div>
          <div className="h-2 mt-[72px] bg-light-warm-grey rounded-full dark:bg-gray-700 max-w-[360px] mb-2.5"></div>
          <div className="h-2 bg-light-warm-grey rounded-full dark:bg-gray-700 mb-2.5"></div>
          <div className="h-2 bg-light-warm-grey rounded-full dark:bg-gray-700 max-w-[330px] mb-2.5"></div>
          <div className="h-2 bg-light-warm-grey rounded-full dark:bg-gray-700 max-w-[300px] mb-2.5"></div>
          <div className="h-2 bg-light-warm-grey rounded-full dark:bg-gray-700 max-w-[360px]"></div>
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    </div>
  )
}

export default LoadingBar

