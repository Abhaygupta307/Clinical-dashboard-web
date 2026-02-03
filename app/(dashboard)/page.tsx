'use client'

import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { contentNavs } from '@/statics/constants'
import { useContext, useState } from 'react'

function Dashboard() {
  const { currentView } = useContext(PatientContext)
  const [currentSection, setCurrentSection] = useState('patient-info')
  if (contentNavs?.[currentView as string] == null) {
    return null
  }
  return (
    <div className="bg-site-background min-w-[220px]">
      <div
        className={cn([
          'sticky flex-col top-2 mt-6 mr-4 flex-1 max-w-[220px] h-max bg-white rounded-[8px] max-h-[calc(100vh-194px)] overflow-y-hidden',
          currentView == 'care-plan' &&
            'max-w-[300px] w-[300px] max-h-[calc(100vh-324px)] mr-0',
        ])}
      >
        <h3 className="text-heading-sm text-neutral-secondary px-3 pt-3">
          On this page
        </h3>
        <div
          className={cn([
            'flex gap-2 flex-col py-3 px-[10px] h-max max-h-[calc(100vh-226px)] overflow-y-auto',
            currentView === 'care-plan' && 'max-h-[calc(100vh-416px)]',
          ])}
        >
          {contentNavs?.[currentView as string]?.map((item, idx) => (
            <a
              key={item.id + idx}
              href={`#${item.id}`}
              className={cn([
                'left-nav',
                currentSection == item.id && 'bg-surface-hover',
              ])}
              onClick={() => setCurrentSection(item.id)}
            >
              {item.name}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
