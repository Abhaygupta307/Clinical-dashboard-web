import { DatePicker } from '@/components/ui/date-picker'
import SelectBox from '@/components/ui/select-box'
import { capitalize } from '@/libs/utils'
import { stopReasonOptions } from '@/statics/constants'
import {
  Button,
  Spinner,
} from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { format } from 'date-fns'
import { useState } from 'react'

const MoveMedication = ({
  onSubmit,
  isLoading,
  open = false,
  status = 'HISTORIC',
  onCancel,
}: {
  onSubmit: (data: { stopDate: string; stopReason: string }) => void
  isLoading: boolean
  triggerDisabled?: boolean
  open?: boolean
  onCancel?: () => void
  status?: 'HISTORIC' | 'ENTERED IN ERROR' | string
}) => {
  const [stopReason, setStopReason] = useState<any>([])
  const [stopDate, setStopDate] = useState<Date | undefined>(new Date())
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        !open && onCancel && onCancel()
      }}
    >
      <DialogContent
        onInteractOutside={(e) => {
          e.preventDefault()
        }}
        className="p-0 gap-0 w-[620px] max-w-[620px]"
      >
        <DialogHeader
          title="Approve care plan"
          className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border rounded-md"
        >
          <span className="text-dark-green font-semibold">
            Move to {capitalize(status.toLowerCase())}
          </span>
        </DialogHeader>
        <div className="p-4 flex gap-4">
          <SelectBox
            label="Stop Reason"
            value={stopReason}
            options={stopReasonOptions}
            onChange={(value) => setStopReason(value)}
            className="w-full"
            placeholder="Select status"
            disabled={isLoading}
          />
          <DatePicker
            label="Stop Date"
            onDateSelected={(date) => setStopDate(date)}
            selected={stopDate}
          />
          {/* <CardBanner
            variant="warning"
            description="This action will save all the changes to Salesforce and update the records on Athena as well."
            style="simple"
          /> */}
        </div>
        <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
          <Button
            variant={'outline'}
            className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
            disabled={isLoading}
            onClick={onCancel}
          >
            Discard
          </Button>
          <Button
            variant={'primary'}
            className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
            disabled={isLoading}
            onClick={() =>
              onSubmit({
                stopDate: format(stopDate || new Date(), 'yyyy-MM-dd'),
                stopReason: stopReason?.[0]?.id || '',
              })
            }
          >
            {isLoading && <Spinner className="w-4 h-4 absolute fill-white" />}
            <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
              Move to {capitalize(status.toLowerCase())}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default MoveMedication
