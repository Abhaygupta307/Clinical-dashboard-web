'use client'
import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { RootState } from '@/redux/store'
import { sideNavigationNew } from '@/statics/menu'
import { usePathname, useSearchParams } from 'next/navigation'
import { useContext, useState } from 'react'
import { useSelector } from 'react-redux'
import Navigation from './navigation'

const SideNavigation = () => {
  const [navExpanded, setNavExpanded] = useState(false)
  const [pinned, setPinned] = useState(false)
  const params = useSearchParams()
  const path = usePathname()
  const curentPage = path.replace('/new', '').split('/').pop() || 'dashboard'
  const schedulingPilotUser = useSelector(
    (state: RootState) => state.user.schedulingPilotUser
  )
  const carePlanStatus = useSelector(
    (state: RootState) => state.patient.data?.carePlanStatus
  )
  const careGoalsCount = useSelector(
    (state: RootState) => state.careGoals.data?.length || 0
  )
  const { encounterId, visitNavigatorCompleted } = useContext(PatientContext)

  const showVisitNavigator = !!(
    (encounterId && params.get('fromathena')) ||
    params.get('sfvisit')
  )

  // const handleNavigate = () => {
  //   setNavExpanded(false)
  // }
  return (
    <>
      {!pinned && (
        <div
          className={cn([
            ' bg-black/50 absolute z-[101] transition-opacity duration-300 opacity-0',
            navExpanded && 'w-full opacity-100',
          ])}
          style={{
            height: 'calc(100vh - var(--patient-banner-height))',
          }}
        ></div>
      )}
      <nav
        onMouseEnter={() => !pinned && setNavExpanded(true)}
        onMouseLeave={() => !pinned && setNavExpanded(false)}
        className={cn([
          'peer absolute z-[101] left-0 transition-all duration-300 flex-1 px-4 py-[8px] pt-4 flex flex-col gap-1 bg-white',
          navExpanded
            ? 'max-w-[320px] min-w-[320px] ease-out shadow-lg'
            : 'max-w-[68px] min-w-[68px] duration-300 ease-out items-start',
          pinned && 'relative',
        ])}
        data-nav-expanded={navExpanded.toString()}
        style={{
          height: 'calc(100vh - var(--patient-banner-height))',
        }}
      >
        {/* <span
          className={cn([
            ' top-2 z-[101] pb-1 transition-opacity duration-0 delay-200 text-neutral-secondary text-heading-sm font-normal flex items-center gap-2',
            // !navExpanded && 'opacity-0 duration-0 delay-0',
          ])}
        >
          <Button
            variant="tertiary"
            size="sm"
            className={cn(['max-w-[32px] max-h-[32px] min-w-[32px]'])}
            // leftIcon={navExpanded ? faArrowLeftToLine : faArrowRightToLine}
            onClick={() => setPinned(!pinned)}
          >
            <FontAwesomeIcon icon={faSidebar} className="absolute w-4 h-4" />
          </Button>
        </span> */}
        <ul className="flex flex-col gap-2 list-none h-[calc(100vh-160px)] overflow-y-auto mt-1">
          {sideNavigationNew(showVisitNavigator, schedulingPilotUser).map(
            (nav, idx) => (
              <Navigation
                nav={nav}
                active={curentPage}
                key={nav.name + idx}
                mode={navExpanded ? 'expanded' : 'collapsed'}
                carePlanStatus={carePlanStatus}
                careGoals={careGoalsCount}
                visitNavigatorCompleted={visitNavigatorCompleted}
                // onNavigate={handleNavigate}
              />
            )
          )}
        </ul>
      </nav>
    </>
  )
}

export default SideNavigation

