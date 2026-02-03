'use client'
// @monogram/ui import removed
const WorkstepAction = dynamic(() => import('./workplan-step-action'), {
  ssr: false,
})
import CarePlanApproval from '../care-plan-approval'
import { helpTextSteps } from '@/statics/constants'
import { cn } from '@/libs/utils'
import { useContext, useState } from 'react'
import { PatientContext } from '@/providers/patient-provider'
import dynamic from 'next/dynamic'
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

/**
 * @deprecated Use the new version in submit-careplan.tsx
 */

export const SubmitCarePlan = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  const [showMore, setShowMore] = useState(false)
  let helpTexts = helpTextSteps()['submit-care-plan']
  const CARE_PLAN_STATUSES = ['Update Required', 'No/New Plan']
  const { carePlanStatus } = useContext(PatientContext)
  const showBanner = CARE_PLAN_STATUSES.includes(carePlanStatus || '')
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
        {!showBanner && (
          <CardBanner
            variant="info"
            style="compact"
            description="This Care Plan cannot be submitted in its current status."
          />
        )}
        {showBanner && helpTexts && (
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
        <WorkstepAction
          task={task}
          onUpdated={onUpdate}
          isWorkplanCompleted={isWorkplanCompleted}
          disableWhenCompleted={true}
          completeActionComponent={(updateStatus) => {
            return (
              <CarePlanApproval showCarePlan={true} onUpdate={updateStatus} />
            )
          }}
          actionLabel="Proceed"
        />
      </div>
    </Card>
  )
}

