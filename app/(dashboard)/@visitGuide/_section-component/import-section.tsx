'use client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import VisitGuideTable from '@/components/visit-guide-table'
import dynamic from 'next/dynamic'
const WorkstepAction = dynamic(() => import('./workplan-step-action'))

interface BasicVisitSectionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdate: (status: string) => void
  isWorkplanCompleted?: boolean
}

export const ImportSection = ({
  task,
  onUpdate,
  isWorkplanCompleted,
}: BasicVisitSectionProps) => {
  // const [status, setStatus] = useState(task.status)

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
        <p>
          In addition to the Assessment selected, the Clinical Summary, Last 3
          of the Compact Labs, and Vitals will also import into your Athena
          note.
        </p>
      </CardContent>
      <div className="flex gap-4 border-t border-solid border-border-secondary px-6 py-4">
        <VisitGuideTable buttonText="Import data" />
        <WorkstepAction
          task={task}
          onUpdated={(status) => {
            onUpdate(status)
          }}
          actionLabel="Proceed"
          isWorkplanCompleted={isWorkplanCompleted}
        />
      </div>
    </Card>
  )
}
