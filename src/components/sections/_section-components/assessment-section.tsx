'use client'
import useFetch from '@/hooks/useFetch'
import { cn } from '@/libs/utils'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useUrls } from '@/hooks/useUrls'
import { RootState } from '@/redux/store'
import { helpTextSteps } from '@/statics/constants'
import dynamic from 'next/dynamic'
import { useSelector } from 'react-redux'
import { useSiteState } from '@/providers/site-provider'
const WorkstepAction = dynamic(() => import('./workplan-step-action'), {
  ssr: false,
})
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
  helpTexts?: string[]
}

export const AssessmentSection = ({
  task,
  onUpdate,
  isWorkplanCompleted,
  helpTexts: _helpTexts,
}: BasicVisitSectionProps) => {
  const { siteSettings } = useSiteState()
  const { sfUrl } = useUrls()
  const [isInProgress, setIsInProgress] = useState(false)
  const params = useSearchParams()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)

  const [showMore, setShowMore] = useState(false)
  let helpTexts = helpTextSteps()['assessment']

  if (_helpTexts) {
    helpTexts = _helpTexts
  }

  const { data, isLoading } = useFetch<any>(
    `/api/assessment-question?appointmentId=${params.get('sfvisit')}`,
    'text'
  )

  useEffect(() => {
    const workplanStep = localStorage.getItem(`inprogress-workplan-step`)
    if (workplanStep) {
      const json = JSON.parse(workplanStep)
      const status = json[`${task.id}`]
      if (status) {
        setIsInProgress(status == '1')
      }
    }
  }, [])

  useEffect(() => {
    if (task.status !== 'New') {
      setIsInProgress(false)
      const workplanStep = localStorage.getItem(`inprogress-workplan-step`)
      const json = JSON.parse(workplanStep || '{}')
      delete json[`${task.id}`]
      localStorage.setItem(`inprogress-workplan-step`, JSON.stringify(json))
    }
  }, [task.status])

  const startAssessment = () => {
    // Redirect to the assessment page with the appointment ID
    let questionSetId = data

    if (task.slug.includes('follow-up')) {
      questionSetId = siteSettings?.FOLLOW_UP_ASSESSMENT_QUESTION_SET_ID
    }

    window.open(sfUrl.assessmentUrl(sfPatientId!, questionSetId), '_blank')
    if (task.status === 'New') {
      const workplanStep = localStorage.getItem(`inprogress-workplan-step`)
      let json: Record<string, string> = {}
      if (workplanStep) {
        json = JSON.parse(workplanStep)
      }
      json[`${task.id}`] = '1'
      localStorage.setItem(`inprogress-workplan-step`, JSON.stringify(json))
      setIsInProgress(true)
    }
  }

  if (isLoading)
    return (
      <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
    )

  return (
    <Card className="bg-white w-full border-0 shadow-none text-dark-green">
      <CardContent className="flex flex-col gap-3 p-6 pb-4">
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
        {/* {isInProgress && (
          <CardBanner
            hideIcon
            variant="info"
            description="This step is in progress"
            style="simple"
            content={
              <>
                <Spinner className="w-4 h-4 fill-info-text" /> This step is in
                progress
              </>
            }
          />
        )} */}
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
      <div className="border-t border-solid border-border-secondary px-6 py-4">
        <WorkstepAction
          task={task}
          onUpdated={(status) => {
            onUpdate(status)
          }}
          isWorkplanCompleted={isWorkplanCompleted}
          actionLabel="Proceed"
          disableWhenCompleted
          completeActionComponent={(updateStatus) => (
            <button
              onClick={() => {
                startAssessment()
              }}
              className={cn(['button button--outline self-start'])}
            >
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-[10px] h-[10px]"
              />
              {isInProgress
                ? 'Continue Assessment'
                : task.status != 'New'
                ? 'Start Another Assessment'
                : 'Start Assessment'}
            </button>
          )}
          keepCompleteActionShown
        />
      </div>
    </Card>
  )
}

