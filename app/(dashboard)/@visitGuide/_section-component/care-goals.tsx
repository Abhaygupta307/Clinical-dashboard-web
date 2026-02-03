'use client'
import {
  faArrowUpRightFromSquare,
  faCircleInfo,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button, Card, CardContent, Chip } from '@monogram/ui'
import { useCallback, useContext, useState } from 'react'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@monogram/ui'
import WorkstepAction from './workplan-step-action'
import PathWayGoalsPage from '../../@pathwaygoals/page'
import { helpTextSteps } from '@/statics/constants'
import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'

interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
  showBtn?: boolean
}

export const CareGoals = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  const patientContext = useContext(PatientContext)
  const [open, setOpen] = useState(false)
  const [markAsDoneFn, setMarkAsDoneFn] = useState<() => void>(() => () => {})
  const [showMore, setShowMore] = useState(false)
  const helpTexts = helpTextSteps()['prioritize-care-goals']
  const handleReceiveMarkAsDoneFn = useCallback((fn: () => void) => {
    setMarkAsDoneFn(() => fn)
  }, [])

  return (
    <>
      <Card className="bg-white w-full border-0 shadow-none text-dark-green">
        <CardContent className="flex flex-col gap-1 p-0">
          <div className="p-6 w-full pb-0">
            <div className="flex justify-between items-center mb-4">
              <h3> Prioritize Care Goals - Required to Sign</h3>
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
          </div>
          <div className="flex gap-4 items-center px-6 py-4 border-t border-solid border-border-secondary">
            <Button
              variant="outline"
              size="icon"
              className="self-start rounded-[8px] px-[12px] py-[6px]"
              onClick={() => {
                patientContext.setCurrentView('care-goals')
              }}
            >
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-[10px] h-[10px]"
              />
              Review goals
            </Button>
            <WorkstepAction
              task={task}
              onUpdated={(status) => onUpdate(status)}
              actionLabel="Proceed"
              isWorkplanCompleted={isWorkplanCompleted}
              hideCompleteAction={true}
            />
          </div>
        </CardContent>
      </Card>
    </>
  )
}
