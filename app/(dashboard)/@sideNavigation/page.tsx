'use client'
import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { sideNavigation } from '@/statics/menu'
import {
  faArrowLeftToLine,
  faArrowRightToLine,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import { useContext, useState } from 'react'
import Navigation from './_components/navigation'

const SideNavigation = () => {
  const [navExpanded, setNavExpanded] = useState(true)
  const params = new URLSearchParams(window.location.search)
  const { carePlanStatus, careGoals, currentView, encounterId } =
    useContext(PatientContext)

  const showVisitNavigator = !!(
    (encounterId && params.get('fromathena')) ||
    params.get('sfvisit')
  )
  return (
    <nav
      className={cn([
        'relative transition-all duration-100 flex-1 px-3 py-[8px] pt-6 flex flex-col gap-1',
        navExpanded
          ? 'max-w-[250px] min-w-[250px] ease-out '
          : 'max-w-[60px] min-w-[60px] duration-100 ease-out items-center',
      ])}
    >
      <span className="border-b border-border-secondary pb-1 text-neutral-secondary text-heading-sm font-normal flex items-center justify-end gap-2">
        <Button
          variant="tertiary"
          className="w-8 h-8"
          onClick={() => setNavExpanded(!navExpanded)}
        >
          <FontAwesomeIcon
            icon={navExpanded ? faArrowLeftToLine : faArrowRightToLine}
            className="w-4 h-4"
          />
        </Button>
      </span>
      <ul className="flex flex-col gap-2 list-none h-[calc(100vh-160px)] overflow-y-auto mt-1">
        {sideNavigation(showVisitNavigator).map((nav, idx) => (
          <Navigation
            nav={nav}
            active={currentView || 'dashboard'}
            key={nav.name + idx}
            mode={navExpanded ? 'expanded' : 'collapsed'}
            carePlanStatus={carePlanStatus}
            careGoals={careGoals}
          />
        ))}
      </ul>
    </nav>
  )
}

export default SideNavigation
