import {
  faCircleExclamation,
  faFlagSwallowtail,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Button,
  ButtonLink,
  Chip,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ImportMedicationRestrictionDialogProps {
  isIncompatibleMedPresent?: boolean
  isMissingRequiredFieldsPresent?: boolean
}
const ImportMedicationRestrictionDialog = ({
  isIncompatibleMedPresent,
  isMissingRequiredFieldsPresent,
}: ImportMedicationRestrictionDialogProps) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <ButtonLink variant={'link'} className="cursor-pointer">
          <FontAwesomeIcon icon={faCircleExclamation} className="w-3 h-3" />
          View import restrictions
        </ButtonLink>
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
          <span className="text-dark-green font-semibold flex items-center gap-2">
            <FontAwesomeIcon icon={faCircleExclamation} className="w-3 h-3" />
            Save and import restrictions
          </span>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-4">
          {/* {isMissingRequiredFieldsPresent && ( */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <span className="text-neutral-dark font-semibold">
                Incomplete details
              </span>
              <Chip variant="surfaceWarning" className="lg:min-w-max">
                Dosage incomplete
              </Chip>
            </div>
            <span className="text-neutral-dark text-md">
              Import will not be allowed with incomplete medications. Please
              update the details or move the medication to a different category.
            </span>
          </div>
          {/* )} */}
          {/* {isIncompatibleMedPresent && ( */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <span className="text-neutral-dark font-semibold">
                Incompatible with Athena
              </span>
              <FontAwesomeIcon
                icon={faFlagSwallowtail}
                className="w-3 h-3 bg-athena-surface p-1 rounded-sm"
              />
            </div>
            <span className="text-neutral-dark text-md">
              Import will not be allowed with medications that has this flag.
              Please update it or move the medication to a different category.
            </span>
            <div className="flex flex-col gap-1"></div>
          </div>
          {/* )} */}
        </div>
        <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
          <DialogClose asChild>
            <Button
              variant={'outline'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
            >
              Discard
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ImportMedicationRestrictionDialog

