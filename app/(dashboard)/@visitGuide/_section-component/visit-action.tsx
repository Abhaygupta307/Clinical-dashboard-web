import {
  Button,
  CardBanner,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  Spinner,
  useToast,
} from '@monogram/ui'
import { useState } from 'react'

export interface VisitActionProps {
  appointmentId: string
  actionLabel?: string
  action: 'checked-in' | 'completed'
  onUpdated: () => void
  actionConfirmationText?: string
  actionConfirmationTitle?: string
  isDoable?: boolean
  validationText?: string
  validationBanner?: string
}
const ACTION_LABELS = {
  'checked-in': 'Check in',
  completed: 'Complete',
}
const STATUS_MAP: { [key: string]: string } = {
  'checked-in': 'Checked in',
  completed: 'Completed',
}

export const VisitAction = ({
  appointmentId,
  onUpdated,
  actionLabel,
  action,
  actionConfirmationText,
  actionConfirmationTitle,
  isDoable,
  validationText,
  validationBanner,
}: VisitActionProps) => {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [isAcceptTerms, setIsAcceptTerms] = useState(false)

  const updateStatus = async (status: string) => {
    setIsLoading(true)
    const res = await fetch(`/api/visit/update-status/${appointmentId}`, {
      method: 'POST',
      body: JSON.stringify({
        status: STATUS_MAP[status] || status,
      }),
    })

    if (!res.ok) {
      setIsLoading(false)

      toast({
        description: `Failed to ${ACTION_LABELS[action]} visit`,
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      return
    }

    const json = await res.json()
    setIsLoading(false)

    if (json.save) {
      onUpdated()
      toast({
        description: `${ACTION_LABELS[action]} successful`,
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } else {
      toast({
        description: json.message || `Failed to ${ACTION_LABELS[action]} visit`,
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={'primary'} disabled={isLoading}>
          {actionLabel || ACTION_LABELS[action]}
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
            {actionConfirmationTitle || actionLabel || 'Perform action'}
          </span>
        </DialogHeader>
        <div className="p-4 flex flex-col gap-4">
          {!isDoable && (
            <CardBanner
              description={validationBanner || 'Some of conditions are not met'}
              variant="warning"
              style="simple"
            />
          )}
          <span className="text-neutral-dark leading-[22.5px]">
            {isDoable
              ? actionConfirmationText ||
                `Are you sure you want to ${action} this visit?`
              : validationText ||
                'Please complete the required actions before proceeding.'}
          </span>
          {isDoable && (
            <div className="flex flex-col gap-1">
              <Checkbox
                label={`I hereby declare that I am marking this appointment to ${action.replace(
                  '-',
                  ' '
                )}.`}
                onCheckedChange={(checked) => {
                  setIsAcceptTerms(!!checked)
                }}
              />
            </div>
          )}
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
              disabled={isLoading || !isAcceptTerms}
              onClick={() => updateStatus(action)}
            >
              {isLoading && <Spinner className="w-4 h-4 absolute" />}
              <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
                {actionLabel || ACTION_LABELS[action]}
              </span>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
