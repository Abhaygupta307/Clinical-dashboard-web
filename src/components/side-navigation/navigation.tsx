import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { IconDefinition } from '@fortawesome/free-brands-svg-icons'
// import {
//   faCheck,
//   faChevronDown,
//   faCircleExclamation,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import Chip from '../ui-v2/chip'
import {
  FC,
  memo,
  MouseEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import Badge from '../ui-v2/badge'

type NavigationType = {
  name: string
  icon?: IconDefinition
  visible: boolean
  children?: Omit<NavigationType, 'icon'>[]
  link?: string
  view?: string
}

interface ISideNavigation extends React.HTMLProps<HTMLLIElement> {
  nav: NavigationType
  mode: 'expanded' | 'collapsed'
  active: string | null
  parentExpanded?: boolean
  onChildrenClick?: () => void
  carePlanStatus?: string
  careGoals?: number
  visitNavigatorCompleted?: boolean
  onNavigate?: () => void
}

const Navigation: FC<ISideNavigation> = ({
  nav,
  mode,
  active,
  parentExpanded,
  className,
  onChildrenClick,
  carePlanStatus,
  careGoals,
  visitNavigatorCompleted,
  onNavigate,
}) => {
  const params = useSearchParams()
  const dropdownRef = useRef<HTMLUListElement>(null)
  const [expanded, setExpanded] = useState(false)
  const { setCurrentView } = useContext(PatientContext)
  const handleExpand = (e: MouseEvent) => {
    // e.preventDefault()
    if (nav.view && nav.link) {
      if (mode !== 'collapsed' || !nav.children) {
        setCurrentView(nav.view)
      }
    }
    if (nav.children) {
      if (mode === 'collapsed') {
        e.preventDefault()
      }
      setExpanded((prev) => !prev)
    }

    if (onChildrenClick && mode === 'collapsed') {
      onChildrenClick()
    }
    onNavigate?.()
  }

  useEffect(() => {
    if (mode === 'collapsed') {
      setExpanded(false)
    } else {
      if (active === nav.view || nav.children?.some((e) => e.view == active)) {
        setExpanded(true)
      } else {
        setExpanded(false)
      }
    }
  }, [mode, active])

  if (!nav.visible) {
    return null
  }

  return (
    <li className="block w-full whitespace-nowrap">
      <Link
        aria-label={nav.name}
        // get query params from the current URL
        href={{
          pathname: nav.link || '#',
          query: {
            ...Object.fromEntries(params.entries()),
          },
        }}
        onClick={handleExpand}
        className={cn([
          'relative items-center w-full text-heading-sm leading-5 text-neutral-secondary hover:text-neutral-dark hover:bg-surface-hover px-2 rounded-md flex gap-2 font-normal py-[8px]',
          (active === nav.view ||
            nav.children?.some((e) => e.view == active)) &&
            'text-neutral-dark font-medium bg-surface-hover hover:bg-surface-hover',
          mode === 'collapsed' && 'w-9 h-9',
          className,
        ])}
      >
        {mode === 'collapsed' && nav.view === 'visit-guide' && (
          <Badge
            variant={
              visitNavigatorCompleted === true
                ? 'success'
                : visitNavigatorCompleted === false
                ? 'info'
                : 'default'
            }
            className="absolute bottom-1 right-1"
          >
            {visitNavigatorCompleted === true ? (
              <FontAwesomeIcon icon={faCheck} className="w-2 h-2" />
            ) : visitNavigatorCompleted === false ? (
              <FontAwesomeIcon icon={faCircleExclamation} className="w-2 h-2" />
            ) : (
              <FontAwesomeIcon icon={faCircleExclamation} className="w-2 h-2" />
            )}
          </Badge>
        )}
        {mode === 'collapsed' && nav.view === 'care-goals' && (
          <Badge variant="info" className="absolute bottom-1 right-1">
            {careGoals}
          </Badge>
        )}
        {mode === 'collapsed' && nav.view === 'care-plan' && (
          <Badge
            variant={
              carePlanStatus === 'Approved'
                ? 'success'
                : carePlanStatus?.includes('Review')
                ? 'info'
                : 'default'
            }
            className="absolute bottom-1 right-1"
          >
            {/* {carePlanStatus === 'Approved' ? (
              <FontAwesomeIcon icon={faCheck} className="w-2 h-2" />
            ) : carePlanStatus?.includes('Review') ? (
              <FontAwesomeIcon icon={faCircleExclamation} className="w-2 h-2" />
            ) : (
              <FontAwesomeIcon icon={faCircleExclamation} className="w-2 h-2" />
            )} */}
          </Badge>
        )}
        {nav.icon && (
          <FontAwesomeIcon
            icon={nav.icon}
            size={mode === 'collapsed' ? 'lg' : '1x'}
            className={cn([
              'text-neutral-secondary w-5 h-5',
              mode === 'collapsed' && 'w-5 h-5',
              (active === nav.view ||
                nav.children?.some((e) => e.view == active)) &&
                'text-light-green',
            ])}
          />
        )}
        {(mode === 'expanded' || parentExpanded) && nav.name}
        {mode === 'expanded' && nav.view === 'care-plan' && carePlanStatus && (
          <Chip
            variant={
              carePlanStatus === 'Approved'
                ? 'success'
                : carePlanStatus === 'Update Required'
                ? 'surfaceWarning'
                : carePlanStatus === 'Pending Review CPM' ||
                  carePlanStatus === 'Pending Review Physician'
                ? 'info'
                : carePlanStatus === 'No/New Plan'
                ? 'default'
                : 'neutral'
            }
            className="whitespace-nowrap ml-1 text-xs h-5"
          >
            {carePlanStatus}
          </Chip>
        )}
        {mode === 'expanded' && nav.view === 'care-goals' && (
          <Chip
            variant="info"
            className="self-end whitespace-nowrap tabular-nums ml-1 text-xs h-5"
          >
            {careGoals}
          </Chip>
        )}
        {mode === 'expanded' && nav.view === 'visit-guide' && (
          <>
            {visitNavigatorCompleted === false ? (
              <Chip variant="info" className="ml-2 h-5 text-xs">
                In-progress
              </Chip>
            ) : visitNavigatorCompleted === true ? (
              <Chip variant="success" className="ml-2 h-5 text-xs">
                Completed
              </Chip>
            ) : null}
          </>
        )}

        {nav.children && mode == 'expanded' && (
          // <FontAwesomeIcon
          //   // icon={faChevronDown}
          //   className={cn([
          //     'text-neutral-secondary w-3 h-3 ml-auto transition-transform duration-150',
          //     expanded && '-rotate-180',
          //   ])}
          // />
          "Down"
        )}
      </Link>

      {nav.children && (
        <ul
          ref={dropdownRef}
          className={cn([
            'grid grid-rows-[0fr] pl-3',
            expanded && 'grid-rows-[1fr]',
            // mode === 'collapsed' &&
            //   'absolute w-max bg-white pl-0 translate-x-[40px] -translate-y-5',
            // mode === 'collapsed' && expanded && 'grid-rows-[1fr]',
            mode === 'expanded' && 'transition-all duration-150',
          ])}
        >
          <div className="overflow-y-hidden flex flex-col w-full translate">
            {nav.children.map((item, idx) => (
              <Navigation
                key={idx}
                onChildrenClick={() => {
                  setExpanded(false)
                }}
                parentExpanded={expanded}
                nav={item}
                mode={mode}
                active={active}
                className={cn([
                  'border-l-2 w-full pl-4 border-border rounded-l-none rounded-r-sm h-8 hover:bg-site-background',
                  mode === 'collapsed' &&
                    'px-3 hover:text-neutral-dark hover:bg-site-background',
                  active === item.view &&
                    'border-light-green text-neutral-dark bg-transparent',
                  active === item.view &&
                    mode === 'collapsed' &&
                    'text-neutral-dark',
                ])}
              />
            ))}
          </div>
        </ul>
      )}
    </li>
  )
}

export default memo(Navigation)

