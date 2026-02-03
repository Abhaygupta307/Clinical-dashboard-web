'use client'
import useFetch from '@/hooks/useFetch'
import { sfUrl } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Card, CardContent, Chip } from '@monogram/ui'
import { useSearchParams } from 'next/navigation'
import { useContext, useState } from 'react'

import dynamic from 'next/dynamic'
const WorkstepAction = dynamic(() => import('./workplan-step-action'))
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

export const AssessmentSection = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  const [status, setStatus] = useState(task.status)
  const params = useSearchParams()
  const { sfPatientId } = useContext(PatientContext)
  const { data, isLoading } = useFetch<any>(
    `/api/assessment-question?appointmentId=${params.get('sfvisit')}`,
    'text'
  )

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
        <div className="text-neutral-secondary">
          <h4 className="mb-3 text-base">Tips to complete this step.</h4>
          <ul className="list-disc list-inside ml-2 text-base">
            <li className="text-base leading-[22.5px]">
              Complete the default assessment in Patient 360.
            </li>
          </ul>
        </div>
      </CardContent>
      <div className="border-t border-solid border-border-secondary px-6 py-4">
        <WorkstepAction
          task={task}
          onUpdated={(status) => {
            onUpdate(status)
          }}
          isWorkplanCompleted={isWorkplanCompleted}
          actionLabel="Proceed"
          completeActionComponent={(updateStatus) => (
            <a
              onClick={() => {
                updateStatus('Completed')
              }}
              className="button button--outline self-start"
              href={sfUrl.assessmentUrl(sfPatientId, data)}
              target="_blank"
            >
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-[10px] h-[10px]"
              />
              Start Assessment
            </a>
          )}
        />
      </div>
    </Card>
  )
}
