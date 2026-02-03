'use client'
import { usePageNavigation } from '@/hooks/usePageNavigation'
import { cn } from '@/libs/utils'
import { helpTextSteps } from '@/statics/constants'
// @monogram/ui import removed
import dynamic from 'next/dynamic'
import { useState } from 'react'
const WorkstepAction = dynamic(() => import('./workplan-step-action'), {
  ssr: false,
})
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
  helpTexts?: string[]
}

export const ReviewLabs = ({
  task,
  onUpdate,
  isWorkplanCompleted,
  helpTexts: _helpTexts,
}: BasicVisitSectionProps) => {
  const { page, navigateTo } = usePageNavigation()
  const [redirecting, setRedirecting] = useState(false)
  const [showMore, setShowMore] = useState(false)
  let helpTexts = helpTextSteps()['review-and-enter-results-and-vitals']

  if (_helpTexts) {
    helpTexts = _helpTexts
  }

  const handleReviewLabs = () => {
    // const url = new URL(window.location.href)
    // const newSearchParams = new URLSearchParams(searchParams.toString())
    // newSearchParams.set('view', 'labs-vitals')
    // url.search = newSearchParams.toString()
    // const finalUrl = url.toString() + (window.location.hash || '')
    // setCurrentView('labs-vitals')
    navigateTo('/new/labs-vitals')
    // router.push(finalUrl)
  }

  const handleUpdateStatus = (status: string) => {
    if (page === 'labs-vitals') {
      setRedirecting(true)
      setTimeout(() => {
        navigateTo('/new/visit-guide')
        setRedirecting(false)
      }, 3000)
    }
    onUpdate(status)
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-white w-full border-0 shadow-none text-dark-green">
        <CardContent className="flex flex-col gap-1 p-0">
          <div className="p-6 w-full pb-0">
            <div className="flex justify-between items-center mb-4">
              <h3>{task.name}</h3>
              <Chip
                variant={
                  task.status != 'Completed'
                    ? task.status == 'Not Complete'
                      ? 'info'
                      : 'warning'
                    : 'success'
                }
              >
                {task.status != 'Completed'
                  ? task.status == 'Not Complete'
                    ? 'Skipped'
                    : 'Pending'
                  : 'Done'}
              </Chip>
            </div>

            {helpTexts && (
              <div className="text-neutral-secondary font-normal relative">
                <h4 className="mb-3 text-base">Tips to complete this step.</h4>
                <ul
                  className={cn([
                    'list-disc list-inside ml-2 text-base absolute w-full transition-opacity opacity-100 delay-75',
                    showMore && 'opacity-0',
                    helpTexts.length <= 1 && 'hidden',
                  ])}
                >
                  <li
                    className={cn([
                      'text-base leading-[22.5px] -indent-5 pl-5 truncate',
                    ])}
                  >
                    <span>{helpTexts[0]}...</span>
                  </li>
                </ul>
                <ul
                  className={cn([
                    'list-disc list-inside ml-2  grid grid-rows-[0fr] text-base transition-all opacity-0 duration-300',
                    showMore || helpTexts.length <= 1
                      ? 'grid-rows-[1fr] opacity-100'
                      : '',
                  ])}
                >
                  <div className="overflow-hidden flex flex-col gap-2">
                    {helpTexts.map((step, index) => (
                      <li
                        key={index}
                        className={cn([
                          'text-base text-neutral-secondary font-normal  leading-[22.5px] -indent-5 pl-5',
                        ])}
                      >
                        <span>
                          {step}
                          {helpTexts.length > 1 && !showMore ? '...' : ''}
                        </span>
                      </li>
                    ))}
                  </div>
                </ul>
                {helpTexts.length > 1 && (
                  <Button
                    variant={'link'}
                    className={cn([
                      'mt-5 hover:!bg-transparent dark:hover:!bg-transparent',
                      showMore && 'mt-0',
                    ])}
                    onClick={() => setShowMore(!showMore)}
                  >
                    {showMore ? 'Show less' : 'Show more'}
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-4 items-center px-6 py-4 border-t border-solid border-border-secondary">
            {page === 'visit-guide' && task.status == 'New' && (
              <Button
                variant="outline"
                size="icon"
                className="self-start rounded-[8px] px-[12px] py-[6px]"
                onClick={handleReviewLabs}
              >
                Review/Add
              </Button>
            )}
            <WorkstepAction
              task={task}
              hideCompleteAction={page == 'visit-guide'}
              actionLabel="Proceed"
              onUpdated={handleUpdateStatus}
              isWorkplanCompleted={isWorkplanCompleted}
            />
          </div>
        </CardContent>
      </Card>
      {redirecting && (
        <span className="flex gap-2 text-neutral-dark items-center">
          <Spinner className="w-3 h-3 fill-neutral-dark" color="black" />
          Redirecting back to visit navigator
        </span>
      )}
    </div>
  )
}

