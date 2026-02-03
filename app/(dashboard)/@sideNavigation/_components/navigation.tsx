import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { CareGoals } from '@/types/data'
import { IconDefinition } from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { FC, memo, MouseEvent, useContext, useEffect, useState } from 'react'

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
  careGoals?: CareGoals[]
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
  ...props
}) => {
  const [expanded, setExpanded] = useState(true)
  const { setCurrentView } = useContext(PatientContext)
  const handleExpand = (e: MouseEvent) => {
    e.preventDefault()
    if (nav.view && nav.link) {
      setCurrentView(nav.view)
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
    <li className="block w-full">
      <Link
        aria-label={nav.name}
        href={'#'}
        onClick={handleExpand}
        className={cn([
          'items-center w-full text-heading-sm text-neutral-secondary hover:text-neutral-dark hover:bg-surface-hover px-2 rounded-md flex gap-2 font-normal py-[8px]',
          (active === nav.view ||
            nav.children?.some((e) => e.view == active)) &&
            'text-neutral-dark font-medium bg-surface-hover hover:bg-surface-hover',
          className,
        ])}
      >
        {nav.icon && (
          <FontAwesomeIcon
            icon={nav.icon}
            className={cn([
              'text-neutral-secondary w-4 h-4',
              mode === 'collapsed' && 'w-5 h-5 ',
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
            className="whitespace-nowrap ml-1 text-xs"
          >
            {carePlanStatus}
          </Chip>
        )}
        {mode === 'expanded' && nav.view === 'care-goals' && (
          <Chip
            variant="info"
            className="self-end whitespace-nowrap ml-1 text-xs"
          >
            {careGoals?.length || 0}
          </Chip>
        )}
      </Link>

      {nav.children && (
        <ul
          className={cn([
            'grid grid-rows-[0fr] transition-all duration-150 pl-3',
            expanded && 'grid-rows-[1fr]',
            mode === 'collapsed' &&
              'absolute w-max bg-white pl-0 translate-x-[40px] -translate-y-5',
            mode === 'collapsed' && expanded && 'z-50 p-2 rounded-md shadow-lg',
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
                  'border-l w-full pl-4 border-border rounded-l-none rounded-r-sm h-8 hover:bg-site-background',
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
