'use client'
// @monogram/ui import removed
import { helpTextSteps } from '@/statics/constants'
import { cn } from '@/libs/utils'
import { useEffect, useState } from 'react'
import { usePageNavigation } from '@/hooks/usePageNavigation'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'

interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

const DONE_BANNER_TEXT = 'Care plan is already submitted.'
const PENDING_REVIEW_BANNER_TEXT =
  "This care plan can't be submitted under current status, Pending review CPM or Pending review Physician."

const PENDING_STATUSES = ['Update Required', 'No/New Plan']
const PENDING_REVIEW_STATUSES = [
  'Pending Review CPM',
  'Pending Review Physician',
]
const APPROVED_STATUSES = ['Approved']

export const SubmitCarePlan = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  const [showMore, setShowMore] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const pageNavigation = usePageNavigation()
  const carePlanStatus = useSelector(
    (s: RootState) => s.patient.data?.carePlanStatus
  )

  let helpTexts = helpTextSteps()['submit-care-plan']

  const isPending = PENDING_STATUSES.includes(carePlanStatus || '')
  const isPendingReview = PENDING_REVIEW_STATUSES.includes(carePlanStatus || '')
  const isApproved = APPROVED_STATUSES.includes(carePlanStatus || '')

  const handleButtonClick = () => {
    pageNavigation.navigateTo('/new/care-plan')
  }

  useEffect(() => {
    if (isPendingReview && task.status == 'New') {
      handleUpdateStatus('Not Complete')
      return
    }

    if (isApproved && task.status != 'Completed') {
      handleUpdateStatus('Completed')
      return
    }
  }, [carePlanStatus])

  const handleUpdateStatus = async (status: string) => {
    setIsLoading(true)
    const res = await fetch(`/api/workplan/checklist`, {
      method: 'POST',
      body: JSON.stringify([
        {
          id: task.id,
          status: status,
          unableToCompleteReason:
            status === 'Not Complete' ? 'Not Applicable' : null,
        },
      ]),
    })

    if (!res.ok) {
      setIsLoading(false)
      return
    }

    const json = await res.json()
    setIsLoading(false)

    json[0].save && onUpdate(status)
  }

  return (
    <Card className="bg-white w-full border-0 shadow-none text-dark-green">
      <CardContent className="flex flex-col gap-3  p-6 pb-4">
        <div className="flex justify-between items-center">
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
        {!isPending && (
          <CardBanner
            variant="info"
            style="compact"
            description={
              isApproved ? DONE_BANNER_TEXT : PENDING_REVIEW_BANNER_TEXT
            }
          />
        )}
        {isPending && helpTexts && (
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
              <div className="overflow-hidden flex flex-col  gap-2">
                {helpTexts.map((step, index) => (
                  <li
                    key={index}
                    className={cn([
                      'text-base text-neutral-secondary font-normal leading-[22.5px] -indent-5 pl-5',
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
      </CardContent>
      <div className=" border-t border-solid flex gap-4 border-border-secondary px-6 py-4">
        {isPending ? (
          <Button
            variant={'secondary'}
            className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
            onClick={handleButtonClick}
            disabled={isLoading}
          >
            Review and submit
          </Button>
        ) : (
          <Button
            variant="outline"
            className="rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max"
            onClick={handleButtonClick}
            disabled={isLoading}
          >
            Review care plan
          </Button>
        )}
      </div>
    </Card>
  )
}

