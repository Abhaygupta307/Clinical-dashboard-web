import { useUrls } from '@/hooks/useUrls'
import { cn } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { useSelector } from 'react-redux'
const WorkstepAction = dynamic(() => import('./workplan-step-action'), {
  ssr: false,
})
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  description?: string
  statusOrigin: string
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
  helpText?: string | string[]
  bannerDescription?: string
}

export const ScheduleVisitSection = ({
  task,
  onUpdate,
  isWorkplanCompleted,
  helpText,
  bannerDescription,
}: BasicVisitSectionProps) => {
  const { sfUrl } = useUrls()
  const [showMore, setShowMore] = useState(false)

  const sfPatientId = useSelector((state: RootState) => state.patient.id)

  return (
    <Card className="bg-white  w-full border-0 shadow-none text-dark-green">
      <CardContent className="flex flex-col gap-4 p-6 pb-4">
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
        <CardBanner
          variant="info"
          style="compact"
          description={
            bannerDescription ||
            'For patient cost sharing and billing questions, contact 1-800-306-5497 or billingsupport@monogramhealth.com.'
          }
        />
        {helpText && Array.isArray(helpText) ? (
          <div className="text-neutral-secondary font-normal relative">
            <h4 className="mb-3 text-base">Tips to complete this step.</h4>
            <ul
              className={cn([
                'list-disc list-inside ml-2 text-base absolute w-full transition-opacity opacity-100 delay-75',
                showMore && 'opacity-0',
                helpText.length <= 1 && 'hidden',
              ])}
            >
              <li
                className={cn([
                  'text-base leading-[22.5px] -indent-5 pl-5 truncate',
                ])}
              >
                <span>{helpText[0]}...</span>
              </li>
            </ul>
            <ul
              className={cn([
                'list-disc list-inside ml-2  grid grid-rows-[0fr] text-base transition-all opacity-0 duration-300',
                showMore || helpText.length <= 1
                  ? 'grid-rows-[1fr] opacity-100'
                  : '',
              ])}
            >
              <div className="overflow-hidden flex flex-col gap-2">
                {helpText.map((step, index) => (
                  <li
                    key={index}
                    className={cn([
                      'text-base text-neutral-secondary font-normal leading-[22.5px] -indent-5 pl-5',
                    ])}
                  >
                    <span>
                      {step}
                      {helpText.length > 1 && !showMore ? '...' : ''}
                    </span>
                  </li>
                ))}
              </div>
            </ul>
            {helpText.length > 1 && (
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
        ) : (
          <p className="leading-5 text-[14px]">{helpText}</p>
        )}
      </CardContent>
      <div className=" flex gap-4 items-center  px-6 py-4 border-t border-solid border-border-secondary">
        <WorkstepAction
          task={task}
          onUpdated={onUpdate}
          isWorkplanCompleted={isWorkplanCompleted}
          completeActionComponent={(updateStatus) => (
            <a
              target="_blank"
              href={sfUrl.patient(sfPatientId!)}
              onClick={() => updateStatus('Completed')}
              className={cn([
                'button button--outline',
                'rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] h-8',
              ])}
            >
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-[10px] h-[10px]"
              />
              Schedule appointment
            </a>
          )}
          actionLabel="Proceed"
        />
      </div>
    </Card>
  )
}

