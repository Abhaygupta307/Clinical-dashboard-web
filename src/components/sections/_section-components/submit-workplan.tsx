import {
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  Spinner,
  CardBanner,
  useToast,
} from '@monogram/ui'
import { useState } from 'react'

interface CompleteWorkplanProps {
  workplanId: string
  tasks: { id: string; name: string; slug: string; status: string }[]
  isCompleted: boolean
  onWorkplanComplete: () => void
  isDoable?: boolean
  validationText?: string
  validationBanner?: string
  isMissingRequiredSteps?: boolean
  requiredSteps?: {
    id: string
    name: string
    slug: string
    status: string
  }[]
  isCheckedIn?: boolean
}
export const CompleteWorkplan = ({
  workplanId,
  isCompleted: isWorkplanCompleted,
  tasks,
  onWorkplanComplete,
  isDoable,
  validationText,
  validationBanner,
  isMissingRequiredSteps,
  requiredSteps = [],
  isCheckedIn = false,
}: CompleteWorkplanProps) => {
  const [data, setData] = useState(null)
  const { toast } = useToast()
  const [isCompleted, setIsCompleted] = useState(isWorkplanCompleted)
  const [isLoading, setIsLoading] = useState(false)
  const [isAcceptTerms, setIsAcceptTerms] = useState(false)

  const submitCompletion = async () => {
    setIsLoading(true)
    const res = await fetch(`/api/workplan`, {
      method: 'POST',
      body: JSON.stringify({
        workPlanId: workplanId,
        steps: [],
      }),
    })

    if (!res.ok) {
      setIsLoading(false)
      toast({
        description: 'Completing work plan failed',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      return
    }

    const json = await res.json()
    setData(json)
    setIsLoading(false)

    if (json.save) {
      setIsCompleted(true)
      onWorkplanComplete()
      toast({
        description: 'Work plan completed successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } else {
      const message = json.message || 'Completing work plan failed'
      toast({
        description: message,
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 10000,
      })
    }
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto">
      <div className="mt-2 gap-[16px] bg-white p-4 w-full flex flex-col justify-start patientconsent rounded-[4px] border border-light-slate">
        <div className="flex gap-2 flex-col xl:flex-row justify-start">
          <span className="text-dark-green patient text-[14px] whitespace-nowrap">
            Complete visit documentation
          </span>
          <Chip
            variant={isCompleted ? 'success' : 'warning'}
            className="whitespace-nowrap"
          >
            {isCompleted
              ? 'Completed'
              : (requiredSteps?.length || 0) +
                ' pending item' +
                ((requiredSteps?.length || 0) > 1 ? 's' : '')}
          </Chip>
        </div>
        {!isCompleted && (
          <div className="flex gap-2 items-center flex-wrap">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant={'primary'} disabled={isLoading}>
                  Complete
                </Button>
              </DialogTrigger>
              <DialogContent
                onInteractOutside={(e) => {
                  e.preventDefault()
                }}
                className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
              >
                <DialogHeader
                  title="Approve care plan"
                  className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border"
                >
                  <span className="text-dark-green font-semibold">
                    Complete visit documentation
                  </span>
                </DialogHeader>

                <div className="p-4 flex flex-col gap-4">
                  {!isCheckedIn && (
                    <CardBanner
                      description={
                        validationBanner || 'Some of conditions are not met'
                      }
                      variant="warning"
                      style="compact"
                    />
                  )}
                  {isMissingRequiredSteps && isCheckedIn && (
                    <>
                      <CardBanner
                        description="Please complete the required actions before proceeding."
                        variant="danger"
                        style="compact"
                      />
                      <ul className="list-disc flex flex-col gap-3 pl-6 max-w-max">
                        {requiredSteps.map((step) => (
                          <li
                            key={step.id}
                            className="text-neutral-dark list-item"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <span className="truncate">{step.name}</span>
                              <Chip
                                variant={
                                  step.status != 'Completed'
                                    ? step.status == 'Not Complete'
                                      ? 'info'
                                      : 'warning'
                                    : 'success'
                                }
                              >
                                {step.status != 'Completed'
                                  ? step.status == 'Not Complete'
                                    ? 'Skipped'
                                    : 'Pending'
                                  : 'Done'}
                              </Chip>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  <span className="text-neutral-dark">
                    {isDoable
                      ? 'Some items are still on pending states. Do you wish to complete the work plan with those pending items.'
                      : !isCheckedIn
                      ? validationText
                      : null}
                  </span>
                </div>
                <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
                  <DialogClose>
                    <Button
                      variant={'outline'}
                      className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                      disabled={isLoading}
                    >
                      {isDoable ? 'Cancel' : 'Dismiss'}
                    </Button>
                  </DialogClose>
                  {isDoable && (
                    <Button
                      variant={'primary'}
                      className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
                      disabled={isLoading}
                      onClick={() => submitCompletion()}
                    >
                      {isLoading && (
                        <Spinner className="w-4 h-4 absolute fill-white" />
                      )}
                      <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
                        Complete plan
                      </span>
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </div>
  )
}

