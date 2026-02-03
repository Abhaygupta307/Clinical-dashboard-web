import { cn } from '@/libs/utils'
import {
  faChevronDown,
  faChevronUp,
  faCircleCheck,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import {
  FC,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { CompleteVisit } from '../sections/_section-components/complete-visit'
import { CompleteWorkplan } from '../sections/_section-components/submit-workplan'
import { stepsSettings } from '@/statics/visit-guide/step-config'

interface ScrollableNavigationProps {
  isLoading: boolean
  data: any
  error: any
  checklistStatus: any
  refresh: () => void
  children?: React.ReactNode // extendable for future use
}

const ScrollableNavigation: FC<ScrollableNavigationProps> = ({
  isLoading,
  data,
  error,
  checklistStatus,
  refresh,
  children,
}) => {
  const [currentSection, setCurrentSection] = useState('patient-info')
  const [scrollPos, setScrollPos] = useState(0)
  const [maxScroll, setMaxScroll] = useState(150)
  const containerRef = useRef<HTMLDivElement>(null)
  const outerRef = useRef<HTMLDivElement>(null)

  const requiredForVisitCompletion = useMemo(() => {
    return data.checklist?.filter((task: any) => {
      let listed = false
      Object.keys(stepsSettings).forEach((key) => {
        if (task.slug.includes(key)) {
          const stepConfig = stepsSettings[key] || stepsSettings[task.slug]
          if (stepConfig?.requiredForVisitCompletion) {
            listed =
              stepConfig.requiredForVisitCompletion.some(
                (item) =>
                  data?.appointment?.type.split(' Visit')[0].includes(item)
              ) && task.status === 'New'
            return
          }
        }
      })
      return listed
    })
  }, [data.checklist])

  const requiredForWorkplanCompletion = useMemo(() => {
    return data.checklist?.filter((task: any) => {
      let listed = false
      Object.keys(stepsSettings).forEach((key) => {
        if (task.slug.includes(key)) {
          const stepConfig = stepsSettings[key] || stepsSettings[task.slug]
          if (stepConfig) {
            listed =
              (stepConfig?.requiredForWorkplanCompletion === true ||
                (stepConfig?.requiredForWorkplanCompletion as string[])?.some?.(
                  (item) =>
                    data?.appointment?.type.split(' Visit')[0].includes(item)
                )) &&
              task.status === 'New'
            return
          }
        }
      })
      return listed
    })
  }, [data.checklist])

  const scrollTop = () => {
    if (containerRef.current && scrollPos > 0) {
      setScrollPos((old) => Math.max(0, old - 150))
      containerRef.current.scrollBy({
        top: -150,
        behavior: 'smooth',
      })
    }
  }

  const scrollBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({
        top: 150,
        behavior: 'smooth',
      })
      setScrollPos((old) => Math.max(maxScroll + 1, old + 150))
    }
  }

  const onScroll = () => {
    if (containerRef.current) {
      setScrollPos(containerRef.current.scrollTop)
    }
  }

  useLayoutEffect(() => {
    containerRef.current?.addEventListener('scroll', onScroll)
    return () => {
      containerRef.current?.removeEventListener('scroll', onScroll)
    }
  }, [])

  const onResize = () => {
    const max =
      (containerRef?.current?.scrollHeight || 0) -
      (containerRef?.current?.clientHeight || 0)

    setMaxScroll(() => max)

    setScrollPos(containerRef.current?.scrollTop!)
  }

  useEffect(() => {
    if (!isLoading && containerRef.current) {
      onResize()
    }
  }, [isLoading])

  const renderSkeletonNavigation = () => {
    return (
      <>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
      </>
    )
  }

  return (
    <div ref={outerRef} className="sticky flex-col top-4 w-[360px] h-max mb-20">
      {/* TODO have this on local nav */}
      <div className="relative hovering-scroll">
        <Button
          onClick={scrollTop}
          variant="tertiary"
          className={cn([
            'bg-transparent max-w-full left-0 w-full top-0 absolute border-none rounded-b-none',
            'bg-gradient-to-t from-0% to-30% from-white/50 to-white/80',
            'hover:bg-white py-4 backdrop-blur-[2px] h-10',
            scrollPos <= 0 && 'hidden',
          ])}
        >
          <FontAwesomeIcon
            icon={faChevronUp}
            className="text-neutral-dark w-4 h-4 animate-pulse"
          />
        </Button>
        <Button
          onClick={scrollBottom}
          variant="tertiary"
          className={cn([
            'bg-transparent max-w-full left-0 w-full bottom-0 absolute border-none rounded-t-none',
            'bg-gradient-to-b from-0% to-30% from-white/50 to-white/80',
            'hover:bg-white py-4 backdrop-blur-[2px] h-10',
            scrollPos >= maxScroll && 'hidden',
          ])}
        >
          <FontAwesomeIcon
            icon={faChevronDown}
            className="text-neutral-dark w-4 h-4 animate-pulse"
          />
        </Button>
        <div
          ref={containerRef}
          className="flex gap-2 flex-col bg-white rounded-[8px] py-3 pl-[10px] pr-[3px] overflow-y-scroll max-h-[300px] scroll-area"
        >
          {isLoading
            ? renderSkeletonNavigation()
            : data && !error && checklistStatus
            ? Object.keys(checklistStatus).map((item, index) => (
                <a
                  key={index}
                  href={`#${item}`}
                  className={cn([
                    'flex justify-between items-center gap-4',
                    'left-nav',
                    currentSection == item && 'bg-surface-hover',
                  ])}
                  onClick={() => setCurrentSection(item)}
                >
                  <span className="flex-1 whitespace-nowrap text-ellipsis overflow-hidden font-normal">
                    {data.checklist[index].name}
                  </span>
                  {checklistStatus[item] === 'Completed' && (
                    <FontAwesomeIcon
                      icon={faCircleCheck}
                      className="text-light-green w-[14px] h-[14px]"
                    />
                  )}
                </a>
              ))
            : null}
        </div>
      </div>
      {data?.appointment && !isLoading && (
        <CompleteVisit
          tasks={data?.checklist || []}
          status={data?.appointment.status}
          appointmentId={data?.appointment.appointmentId}
          onUpdated={refresh}
          action="completed"
          requiredSteps={requiredForVisitCompletion || []}
          isDoable={
            data?.appointment.status == 'Checked In' &&
            !requiredForVisitCompletion.some(
              (task: any) => task.status === 'New'
            )
          }
          isCheckedIn={data?.appointment.status === 'Checked In'}
          isMissingRequiredSteps={requiredForVisitCompletion.length > 0}
          validationText="This patient is not yet Checked-in. Please check-in the patient to continue with the service appointment completion."
        />
      )}
      {data?.workPlanId && !isLoading && (
        <CompleteWorkplan
          workplanId={data?.workPlanId}
          tasks={data?.checklist || []}
          isCompleted={data?.isCompleted}
          onWorkplanComplete={refresh}
          isDoable={
            !['Scheduled', 'None', 'Canceled', 'Enroute'].includes(
              data?.appointment.status
            ) &&
            !requiredForWorkplanCompletion.some(
              (task: any) => task.status === 'New'
            )
          }
          isMissingRequiredSteps={requiredForWorkplanCompletion.length > 0}
          isCheckedIn={
            !['Scheduled', 'None', 'Canceled', 'Enroute'].includes(
              data?.appointment.status
            )
          }
          requiredSteps={requiredForWorkplanCompletion || []}
          validationText="This patient is not yet Checked-in. Please check-in the patient to continue with the service appointment completion."
        />
      )}
      {!isLoading && children}
    </div>
  )
}

export default ScrollableNavigation

