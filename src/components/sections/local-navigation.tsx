'use client'
import { cn } from '@/libs/utils'
import { contentNavs } from '@/statics/constants'
import { usePathname, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import CarePlanApproval from './care-plan-approval'

const LocalNavigation = () => {
  const path = usePathname()
  const searchParams = useSearchParams()
  const [currentSection, setCurrentSection] = useState('patient-info')
  const page = [...path.split('/')].pop() || ''

  useEffect(() => {
    if (page === 'care-plan') {
      const hash = window.location.hash.replace('#', '')
      if (hash) {
        setCurrentSection(hash)
        const element = document.getElementById(hash)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      } else {
        setCurrentSection('patient-info')
      }
    }
  }, [page, searchParams])

  const handleNavClick = (itemId: string) => {
    setCurrentSection(itemId)

    window.history.replaceState(null, '', `#${itemId}`)
  }

  if (contentNavs?.[page as string] == null) {
    return null
  }
  return (
    <div className="flex flex-col bg-site-background pt-6 pr-4">
      <div className="bg-site-background min-w-[350px]">
        <div
          className={cn([
            'sticky flex-col top-2 flex-1 max-w-[350px] h-max bg-white rounded-[8px] max-h-[calc(100vh-194px)] overflow-y-hidden',
            page == 'care-plan' && 'max-h-[calc(100vh-224px)] mr-0',
          ])}
        >
          <h3 className="text-heading-sm text-neutral-secondary px-3 pt-3">
            On this page
          </h3>
          <div
            className={cn([
              'flex gap-2 flex-col py-3 px-[10px] h-max max-h-[calc(100vh-226px)] overflow-y-auto',
              page === 'care-plan' && 'max-h-[calc(100vh-316px)]',
            ])}
          >
            {contentNavs?.[page as string]?.map((item, idx) => (
              <a
                key={item.id + idx}
                href={`#${item.id}`}
                className={cn([
                  'left-nav',
                  currentSection == item.id && 'bg-surface-hover',
                ])}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.id)
                  const element = document.getElementById(item.id)
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </div>
      {page === 'care-plan' && <CarePlanApproval />}
    </div>
  )
}

export default LocalNavigation

