'use client'
import { Card, CardContent, Chip } from '@monogram/ui'
import WorkstepAction from './workplan-step-action'
import CarePlanApproval from '../../@carePlanApproval/page'
interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

export const SubmitCarePlan = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-white w-full border-0 shadow-none text-dark-green">
        <CardContent className="flex flex-col gap-1 p-0">
          <div className="p-6 w-full pb-0">
            <div className="flex justify-between items-center mb-4">
              <h3>Submit Care Plan</h3>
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
              disableWhenCompleted={true}
              completeActionComponent={(updateStatus) => {
                return (
                  <CarePlanApproval
                    showCarePlan={true}
                    onUpdate={updateStatus}
                  />
                )
              }}
              actionLabel="Proceed"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
