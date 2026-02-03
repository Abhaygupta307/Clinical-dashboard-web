import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import Tags from '@/components/ui/tags'
import { cn } from '@/libs/utils'
import { MedicationStatement } from '@/types/data'
// import {
//   faArrowUpRightFromSquare,
//   faCheck,
//   faEllipsis,
//   faFileCircleMinus,
//   faFlagSwallowtail,
//   faXmark,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Transition } from '@headlessui/react'
// import {
//   Badge,
//   Button,
//   Chip,
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
//   Spinner,
// } from '@/components/ui/badge'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { FC, Fragment, memo, useMemo } from 'react'
import CardBanner from '../ui/card-banner'
// const Tooltip = dynamic(
//   () => import('@monogram/ui').then((mod) => mod.Tooltip),
//   {
//     ssr: false,
//   }
// )
// const TooltipContent = dynamic(
//   () => import('@monogram/ui').then((mod) => mod.TooltipContent),
//   {
//     ssr: false,
//   }
// )
// const TooltipProvider = dynamic(
//   () => import('@monogram/ui').then((mod) => mod.TooltipProvider),
//   {
//     ssr: false,
//   }
// )
// const TooltipTrigger = dynamic(
//   () => import('@monogram/ui').then((mod) => mod.TooltipTrigger),
//   { ssr: false }
// )
interface MedicationItemProps {
  medication: MedicationStatement
  onEdit: (_medication: MedicationStatement) => void
  value?: string
  onMove: (status: string) => void
  index?: number
  isLoading?: boolean
}
const MedicationItem: FC<MedicationItemProps> = ({
  medication,
  value,
  onEdit,
  index,
  onMove,
  isLoading,
}) => {
  const requiredDosageFields = [
    medication.medicationDosage?.dose?.toString(),
    medication.medicationDosage?.howOften,
    medication.medicationDosage?.route,
  ]
  const itemValue = useMemo(() => {
    if (medication.id) {
      return medication.id
    } else if (medication.entryId) {
      return medication.entryId
    } else {
      return `newmed-${index?.toString()}`
    }
  }, [medication])

  return (
    <AccordionItem value={itemValue}>
      <AccordionTrigger className="flex gap-3 h-10 text-left overflow-hidden">
        <div
          className={cn([
            'flex flex-1 items-center gap-2 max-w-[calc(100%-40px)]',
            // medication.readonly && 'opacity-50',
          ])}
        >
          <span className="truncate text-base font-semibold text-neutral-dark">
            {medication.medication?.name || medication.medicationName}{' '}
            {!!medication.medication?.customMedication
              ? ' - ' + medication.medicationDescription
              : ''}
          </span>
          {/* {!!medication.entryId ? (
            medication.needToReconcile ? (
              <Chip variant="surfaceWarning" className="lg:min-w-max">
                Pending reconciliation
              </Chip>
            ) : null
          ) : requiredDosageFields.some((field) => !field) ||
            !medication.medicationDosage?.unit ? (
            <Chip variant="surfaceWarning" className="lg:min-w-max">
              Dosage incomplete
            </Chip>
          ) : null}
          {(medication.newlyCreated || medication.newlyUpdated) && (
            <Chip variant="info" className="lg:min-w-max">
              Pending import
            </Chip>
          )} */}
        </div>
      </AccordionTrigger>
      {requiredDosageFields.some((field) => field) && (
        <Transition
          as={Fragment}
          leave="transition-all ease-in duration-50"
          leaveFrom="opacity-100 h-[39px]"
          leaveTo="opacity-0 h-0"
          enterFrom="opacity-0 h-0"
          enter="transition-all ease-out duration-50"
          enterTo="opacity-100 h-[39px]"
          show={!value || value !== itemValue}
        >
          <div className={cn(['flex py-2 px-4 gap-4 w-full'])}>
            {/* <span className="py-2 flex gap-4 w-full items-start"> */}
            {!!medication.medicationDosage?.dose?.toString() && (
              <Tags variant="default">{medication.medicationDosage?.dose}</Tags>
            )}
            {(medication.medicationDosage?.unit ||
              medication.medication?.doseForm) && (
              <Tags variant="default">
                {medication.medicationDosage?.unit
                  ? medication.medicationDosage?.unit
                  : medication.medication?.doseForm}
              </Tags>
            )}

            {medication.medicationDosage?.route && (
              <Tags variant="default">
                {medication.medicationDosage?.route}
              </Tags>
            )}
            {medication.medicationDosage?.howOften && (
              <Tags variant="default">
                {medication.medicationDosage?.howOften}
              </Tags>
            )}
            {/* <span className="flex self-end gap-4 flex-1 justify-end">
              {!!medication.medication?.rxNormCode && (
                <Tags variant="default">
                  RxNormCode: {medication.medication?.rxNormCode}
                </Tags>
              )}
              {!!medication.medication?.gpi14Code && (
                <Tags variant="default">
                  Gpi14Code: {medication.medication?.gpi14Code}
                </Tags>
              )}
              {!!medication.medication?.gpi14Code && (
                <Tags variant="default">
                  AthenaId: {medication.medication?.athenaMedId}
                </Tags>
              )}
            </span> */}
            {/* </span> */}
          </div>
        </Transition>
      )}
      <AccordionContent className="flex flex-col px-0 pb-0 gap-4">
        <div className="flex flex-col gap-4 px-4">
          <div className="flex items-center">
            <div className="flex flex-1 flex-col gap-2">
              <span className="text-neutral-dark font-semibold">Dosage</span>
              <span className="text-neutral-secondary font-normal">
                {medication.medicationDosage?.dose || '-'}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <span className="text-neutral-dark font-semibold">Unit</span>
              <span className="text-neutral-secondary font-normal">
                {medication.medicationDosage?.unit || '-'}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <span className="text-neutral-dark font-semibold">Route</span>
              <span className="text-neutral-secondary font-normal">
                {medication.medicationDosage?.route || '-'}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <span className="text-neutral-dark font-semibold">How often</span>
              <span className="text-neutral-secondary font-normal">
                {medication.medicationDosage?.howOften || '-'}
              </span>
            </div>
          </div>
          <div className="flex w-full flex-col">
            <span className="text-neutral-dark font-semibold">
              Medication Description
            </span>
            <span className="text-neutral-secondary font-normal">
              {medication.medicationDescription || '-'}
            </span>
          </div>
        </div>
        {!medication.isValidMedId && (
          <div className="px-4">
            <CardBanner
              variant="secondary"
              style="simple"
              icon={faFlagSwallowtail}
              description="Incompatible with Athena"
            />
          </div>
        )}
        {medication.stopReason && medication.status != 'ACTIVE' && (
          <div
            className={cn([
              'px-4',
              requiredDosageFields.some((field) => !field) && 'pt-4',
              !medication.isValidMedId && 'pt-0',
            ])}
          >
            <CardBanner
              variant="info"
              style="simple"
              description={medication.stopReason || 'No reason provided'}
              content={
                <div>
                  {medication.stopReason} :{' '}
                  {medication.stopDate && (
                    <span className="text-neutral-secondary">
                      Stop date{' '}
                      {format(new Date(medication.stopDate), 'MM/dd/yyyy')}
                    </span>
                  )}
                </div>
              }
            />
          </div>
        )}
        <div className="flex w-full gap-2 border-t border-border-secondary p-4">
          {medication.needToReconcile ||
          (requiredDosageFields.some((field) => !field) &&
            medication.id &&
            medication.status == 'ACTIVE' &&
            !medication.readonly) ? (
            <>
              <Button
                variant="primary"
                onClick={() => onEdit(medication)}
                className={cn([isLoading && 'px-2'])}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Spinner className="fill-neutral-dark w-4 h-4" />
                ) : (
                  <FontAwesomeIcon icon={faCheck} className="w-4 h-4" />
                )}
                Add as active medication
              </Button>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(['w-8 h-8', isLoading && 'px-2'])}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Spinner className="fill-neutral-dark w-4 h-4" />
                    ) : (
                      <FontAwesomeIcon
                        icon={faXmark}
                        className="w-4 h-4 text-critical-text"
                      />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel className="text-neutral-secondary">
                    Move to
                  </DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => onMove('HISTORIC')}>
                    Historic
                  </DropdownMenuItem>
                  {/* <DropdownMenuItem onSelect={() => onMove('ENTERED IN ERROR')}>
                    Entered in error
                  </DropdownMenuItem> */}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (medication.entryId ||
              medication.status != 'ACTIVE' ||
              medication.readonly) &&
            !(medication.newlyCreated || medication.newlyUpdated) ? null : (
            <Button
              variant="outline"
              onClick={() => onEdit(medication)}
              disabled={isLoading}
            >
              {isLoading ? (
                <Spinner className="fill-neutral-dark w-4 h-4" />
              ) : (
                'Edit Medication'
              )}
            </Button>
          )}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className=" h-8 w-8"
                disabled={isLoading}
              >
                <FontAwesomeIcon icon={faEllipsis} className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {(medication.status != 'ACTIVE' ||
                medication.needToReconcile ||
                requiredDosageFields.some((field) => !field) ||
                medication.readonly) &&
              !(medication.newlyCreated || medication.newlyUpdated) ? null : (
                <>
                  <DropdownMenuLabel className="text-neutral-secondary">
                    Move to
                  </DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => onMove('HISTORIC')}>
                    Historic
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onMove('ENTERED IN ERROR')}>
                    Entered in error
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuLabel className="text-neutral-secondary">
                Open in
              </DropdownMenuLabel>
              <DropdownMenuItem>
                Athena{' '}
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="w-3 h-3"
                />
              </DropdownMenuItem>
              {/* <DropdownMenuItem>
                Salesforce{' '}
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="w-3 h-3"
                />
              </DropdownMenuItem> */}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </AccordionContent>
      {!medication.isValidMedId && (!value || value !== itemValue) && (
        <div
          className={cn([
            'p-4 pt-2',
            requiredDosageFields.some((field) => !field) && 'pt-4',
          ])}
        >
          <CardBanner
            variant="secondary"
            style="simple"
            icon={faFlagSwallowtail}
            description="Incompatible with Athena"
          />
        </div>
      )}
      {medication.stopReason && (!value || value !== itemValue) && (
        <div
          className={cn([
            'p-4 pt-2',
            requiredDosageFields.some((field) => !field) && 'pt-4',
            !medication.isValidMedId && 'pt-0',
          ])}
        >
          <CardBanner
            variant="info"
            style="simple"
            description={medication.stopReason || 'No reason provided'}
            content={
              <div>
                {medication.stopReason} :{' '}
                {medication.stopDate && (
                  <span className="text-neutral-secondary">
                    Stop date{' '}
                    {format(new Date(medication.stopDate), 'MM/dd/yyyy')}
                  </span>
                )}
              </div>
            }
          />
        </div>
      )}
      {/* <AccordionContent className="pt-0">
        Yes. It adheres to the WAI-ARIA design pattern.
      </AccordionContent> */}
    </AccordionItem>
  )
}

export default memo(MedicationItem)

