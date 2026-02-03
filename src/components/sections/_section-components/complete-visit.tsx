import { FC } from 'react'
import { VisitAction, VisitActionProps } from './visit-action'
// @monogram/ui import removed

interface CompleteVisitProps extends VisitActionProps {
  status: string
  tasks: { id: string; name: string; slug: string; status: string }[]
}

export const CompleteVisit: FC<CompleteVisitProps> = ({
  status,
  tasks,
  requiredSteps,
  ...props
}) => {
  return (
    <div className="w-full max-w-[1440px] mx-auto">
      <div className="mt-2 gap-2 bg-white p-4 w-full flex flex-col justify-start patientconsent rounded-[4px] border border-light-slate">
        <div className="flex gap-2 flex-row justify-start flex-wrap">
          <span className="text-dark-green patient text-[14px] whitespace-nowrap">
            Complete service appointment
          </span>
          {status === 'Completed' ? (
            <Chip variant="success" className="whitespace-nowrap">
              Completed
            </Chip>
          ) : (
            !!requiredSteps?.length && (
              <Chip variant="warning" className="whitespace-nowrap">
                {`${requiredSteps?.length || 0} pending item` +
                  ((requiredSteps?.length || 0) > 1 ? 's' : '')}
              </Chip>
            )
          )}
        </div>
        {status != 'Completed' && (
          <VisitAction
            {...props}
            requiredSteps={requiredSteps}
            actionLabel="Complete"
            actionConfirmationTitle="Complete service appointment"
            actionConfirmationText="You are about to complete the service appointment. Do you want to proceed to complete?"
          />
        )}
      </div>
    </div>
  )
}

