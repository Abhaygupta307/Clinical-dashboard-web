import { FC } from 'react'
import { VisitAction, VisitActionProps } from './visit-action'
import { Badge } from '@/components/ui/badge'

interface CompleteVisitProps extends VisitActionProps {
  status: string
  tasks: { id: string; name: string; slug: string; status: string }[]
}
export const CompleteVisit: FC<CompleteVisitProps> = ({
  status,
  tasks,
  ...props
}) => {
  return (
    <div className="w-full max-w-[1440px] mx-auto">
      <div className="mt-2 gap-2 bg-white p-4 w-full flex flex-col justify-start patientconsent rounded-[4px] border border-light-slate">
        <div className="flex gap-2 flex-col xl:flex-row justify-start">
          <span className="text-dark-green patient text-[14px] whitespace-nowrap">
            Complete service appointment
          </span>
          <Chip
            variant={status == 'Completed' ? 'success' : 'warning'}
            className="whitespace-nowrap"
          >
            {status == 'Completed'
              ? 'Completed'
              : tasks.filter((t) => t.status == 'New').length +
                ' pending actions'}
          </Chip>
        </div>
        {status != 'Completed' && (
          <VisitAction
            {...props}
            actionLabel="Complete"
            actionConfirmationTitle="Complete service appointment"
            actionConfirmationText="You are about to complete the service appointment. Do you want to proceed to complete?"
          />
        )}
      </div>
    </div>
  )
}
