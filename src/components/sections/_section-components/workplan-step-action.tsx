import { cn } from '@/libs/utils'
import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Button,
  CardBanner,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  RadioGroup,
  RadioGroupItem,
  Spinner,
  useToast,
} from '@monogram/ui'
import React, { FC, useState } from 'react'

interface WorkstepActionProps {
  task: { id: string; name: string; slug: string; status: string }
  onUpdated: (status: string) => void
  actionLabel?: string
  isWorkplanCompleted?: boolean
  completeActionComponent?: (
    updateStatus: (status: string) => void,
    isLoading: boolean
  ) => React.ReactNode
  hideCompleteAction?: boolean
  keepCompleteActionShown?: boolean
  showBtn?: boolean
  disableWhenCompleted?: boolean
}
const WorkstepAction: FC<WorkstepActionProps> = ({
  task,
  onUpdated,
  actionLabel,
  // isWorkplanCompleted,
  completeActionComponent,
  hideCompleteAction = false,
  keepCompleteActionShown = false,
  showBtn = false,
  disableWhenCompleted = false,
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [reason, setReason] = useState('Ran out of time')
  const { toast } = useToast()

  const updateStatus = async (status: string) => {
    setIsLoading(true)
    const res = await fetch(`/api/workplan/checklist`, {
      method: 'POST',
      body: JSON.stringify([
        {
          id: task.id,
          status: status,
          unableToCompleteReason: status === 'Not Complete' ? reason : null,
        },
      ]),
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
    setIsLoading(false)

    if (json[0].save) {
      onUpdated(status)
      toast({
        description: 'Checklist item updated successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } else {
      const message = json[0].message || 'Updating checklist item failed'
      toast({
        description: message,
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 10000,
      })
    }
  }
  const isCompleteActionDisabled =
    disableWhenCompleted && task.status === 'Completed'

  if (
    showBtn !== true &&
    (task.status === 'Completed' || task.status === 'Not Complete')
  ) {
    return (
      <div className="flex gap-4">
        {keepCompleteActionShown ? (
          completeActionComponent ? (
            completeActionComponent(updateStatus, isLoading)
          ) : (
            <Button
              variant={'outline'}
              onClick={() => updateStatus('Completed')}
              disabled={isLoading}
            >
              {isLoading && <Spinner className="w-4 h-4" />}
              Mark as done
            </Button>
          )
        ) : null}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              disabled={isCompleteActionDisabled || isLoading}
              variant={'outline'}
              className="!max-w-max min-w-max rounded-[8px] p-[7px] min-h-max"
            >
              {isLoading ? (
                <Spinner className="w-4 h-4 fill-neutral-dark" />
              ) : (
                <FontAwesomeIcon icon={faEllipsis} className="w-4 h-4" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="bg-white min-w-[130px] shadow-md rounded-[4px]"
          >
            <DropdownMenuItem
              onSelect={() => {
                updateStatus('New')
              }}
              className="cursor-pointer"
            >
              Mark as pending
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
  }
  return (
    <div className="flex gap-4">
      {hideCompleteAction ? null : !!completeActionComponent ? (
        completeActionComponent(updateStatus, isLoading)
      ) : (
        <Button
          variant={'outline'}
          onClick={() => updateStatus('Completed')}
          disabled={isLoading}
        >
          {isLoading && <Spinner className="w-4 h-4" />}
          Mark as done
        </Button>
      )}
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="tertiary-plain"
            className={cn(['font-normal ', showBtn && 'hidden'])}
            disabled={isLoading}
          >
            Mark as skipped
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
              Skip doing - {task.name}
            </span>
          </DialogHeader>
          <div className="p-4 flex flex-col gap-4">
            <CardBanner
              description="Please select a reason for not doing this item."
              variant="warning"
              style="compact"
            />
            <RadioGroup
              className="gap-4"
              value={reason}
              onValueChange={setReason}
            >
              <RadioGroupItem value="Ran out of time" label="Ran out of time" />
              <RadioGroupItem value="Not Applicable" label="Not Applicable" />
              <RadioGroupItem value="Patient Refused" label="Patient Refused" />
            </RadioGroup>
          </div>
          <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
            <DialogClose>
              <Button
                variant={'outline'}
                className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                disabled={isLoading}
              >
                Cancel
              </Button>
            </DialogClose>

            <Button
              variant={'primary'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
              disabled={isLoading}
              onClick={() => updateStatus('Not Complete')}
            >
              {isLoading && <Spinner className="w-4 h-4 absolute" />}
              <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
                {actionLabel}
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default WorkstepAction

