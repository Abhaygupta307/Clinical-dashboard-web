import { cn, sfUrl } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { Card, CardContent, Chip, CardBanner } from '@monogram/ui'
import dynamic from 'next/dynamic'
import { useContext } from 'react'
const WorkstepAction = dynamic(() => import('./workplan-step-action'))

interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  description?: string
  statusOrigin: string
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

export const ScheduleVisitSection = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  // const [status, setStatus] = useState(task.status)
  const { sfPatientId } = useContext(PatientContext)

  return (
    <Card className="bg-white  w-full border-0 shadow-none text-dark-green">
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
        <CardBanner
          description="This is a required action."
          variant="info"
          style="simple"
        />
        <p className="leading-5">
          You have not yet scheduled the next follow up visit with this patient.
          We recommend you to schedule the appointments promptly.
        </p>
      </CardContent>
      <div className=" flex gap-4 items-center  px-6 py-4 border-t border-solid border-border-secondary">
        <WorkstepAction
          task={task}
          onUpdated={onUpdate}
          isWorkplanCompleted={isWorkplanCompleted}
          completeActionComponent={(updateStatus) => (
            <a
              target="_blank"
              href={sfUrl.patient(sfPatientId)}
              onClick={() => updateStatus('Completed')}
              className={cn([
                'button button--secondary',
                'rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] h-8 !text-white',
              ])}
            >
              Schedule appointment
            </a>
          )}
          actionLabel="Proceed"
        />
      </div>
    </Card>
  )
}
