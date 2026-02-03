'use client'

import { cn } from '@/libs/utils'
import { Button, Card, CardContent, Chip } from '@monogram/ui'
import dynamic from 'next/dynamic'
import { useState } from 'react'
const WorkstepAction = dynamic(() => import('./workplan-step-action'))

interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  description?: string
  onUpdate: (status: string) => void
  statusOrigin: string
  helpTextSteps?: string[]
  isWorkplanCompleted?: boolean
  requirementCategory?: string
}

export const BasicVisitSection = ({
  task,
  description,
  onUpdate,
  isWorkplanCompleted,
  helpTextSteps,
  requirementCategory,
}: BasicVisitSectionProps) => {
  const [showMore, setShowMore] = useState(false)
  return (
    <Card className="bg-white w-full border-0 shadow-none text-dark-green">
      <CardContent className="flex flex-col gap-3  p-6 pb-4">
        <div className="flex justify-between items-center">
          <h3>
            {task.name}
            {requirementCategory && (
              <> {/* - <em>{REQUIRED_TEXT[requirementCategory]}</em> */}</>
            )}
          </h3>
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

        {description && <p className="text-base">{description}</p>}
        {helpTextSteps && (
          <div className="text-neutral-secondary font-normal relative">
            <h4 className="mb-3 text-base">Tips to complete this step.</h4>
            <ul
              className={cn([
                'list-disc list-inside ml-2 text-base absolute w-full transition-opacity opacity-100 delay-75',
                showMore && 'opacity-0',
                helpTextSteps.length <= 1 && 'hidden',
              ])}
            >
              <li
                className={cn([
                  'text-base leading-[22.5px] -indent-5 pl-5 truncate',
                ])}
              >
                <span>{helpTextSteps[0]}...</span>
              </li>
            </ul>
            <ul
              className={cn([
                'list-disc list-inside ml-2  grid grid-rows-[0fr] text-base transition-all opacity-0 duration-300',
                showMore || helpTextSteps.length <= 1
                  ? 'grid-rows-[1fr] opacity-100'
                  : '',
              ])}
            >
              <div className="overflow-hidden flex flex-col gap-2">
                {helpTextSteps.map((step, index) => (
                  <li
                    key={index}
                    className={cn([
                      'text-base text-neutral-secondary font-normal leading-[22.5px] -indent-5 pl-5',
                    ])}
                  >
                    <span>
                      {step}
                      {helpTextSteps.length > 1 && !showMore ? '...' : ''}
                    </span>
                  </li>
                ))}
              </div>
            </ul>
            {helpTextSteps.length > 1 && (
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
          actionLabel="Proceed"
          onUpdated={(status: string) => onUpdate(status)}
          isWorkplanCompleted={isWorkplanCompleted}
        />
      </div>
    </Card>
  )
}
