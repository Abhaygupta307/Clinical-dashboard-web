import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from '@/components/ui/dialog'

const ImportMedication = ({
  onSubmit,
  isLoading,
  triggerDisabled,
}: {
  onSubmit: () => void
  isLoading: boolean
  triggerDisabled?: boolean
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="primary" disabled={isLoading || triggerDisabled}>
          {isLoading && <Spinner className="w-4 h-4 absolute fill-white" />}
          <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
            Save and import
          </span>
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
            Complete medication reconciliation
          </span>
        </DialogHeader>
        <div className="p-4 flex flex-col gap-4">
          <CardBanner
            variant="warning"
            description="This action will save all the changes to Salesforce and update the records on Athena as well."
            style="simple"
          />
          <span className="text-neutral-dark">
            Do you want to proceed importing?
          </span>
        </div>
        <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
          <DialogClose asChild>
            <Button
              variant={'outline'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
              disabled={isLoading}
            >
              Discard
            </Button>
          </DialogClose>
          <Button
            variant={'primary'}
            className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
            disabled={isLoading}
            onClick={onSubmit}
          >
            {isLoading && (
              <Spinner className="w-4 h-4 absolute fill-neutral-dark" />
            )}
            <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
              Import
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ImportMedication

