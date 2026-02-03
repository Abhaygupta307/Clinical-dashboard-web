'use client'
import { useUrls } from '@/hooks/useUrls'
import { RootState } from '@/redux/store'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { useSelector } from 'react-redux'
import WorkstepAction from './workplan-step-action'
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

export const ClinicalNotes = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  const { sfUrl } = useUrls()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)

  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-white w-full border-0 shadow-none text-dark-green">
        <CardContent className="flex flex-col gap-1 p-0">
          <div className="p-6 w-full pb-0">
            <div className="flex justify-between items-center mb-4">
              <h3>Complete Clinical Note </h3>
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
          </div>
          <div className=" flex gap-4 items-center  px-6 py-4 border-t border-solid border-border-secondary">
            <WorkstepAction
              task={task}
              onUpdated={onUpdate}
              isWorkplanCompleted={isWorkplanCompleted}
              completeActionComponent={(updateStatus) => (
                <a
                  target="_blank"
                  href={sfUrl.clinicalNote(sfPatientId!)}
                  onClick={() => updateStatus('Completed')}
                  className="button button--outline self-start"
                >
                  <FontAwesomeIcon
                    icon={faArrowUpRightFromSquare}
                    className="w-[10px] h-[10px]"
                  />
                  Review Clinical Note
                </a>
              )}
              actionLabel="Proceed"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

