'use client'
import VisitGuideTable from '@/components/visit-guide-table'
import VisitGuideTableOld from '@/components/visit-guide-table/old'
import { useSiteState } from '@/providers/site-provider'
// @monogram/ui import removed
import dynamic from 'next/dynamic'
const WorkstepAction = dynamic(() => import('./workplan-step-action'), {
  ssr: false,
})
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
  const { featureFlags } = useSiteState()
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
          style="compact"
        />
        <p>
          In addition to the Assessment selected, the Clinical Summary, Last 3
          of the Compact Labs, and Vitals will also import into your Athena
          note.
        </p>
      </CardContent>
      <div className="flex gap-4 border-t border-solid border-border-secondary px-6 py-4">
        {featureFlags?.ENABLE_IMPORT_HPI ? (
          <VisitGuideTable buttonText="Import data" />
        ) : (
          <VisitGuideTableOld buttonText="Import data" />
        )}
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

