import { TextHint } from '@/components/text-hint'
import { convertDobAndAge } from '@/libs/utils'
import { useSiteState } from '@/providers/site-provider'
import { RootState } from '@/redux/store'
import {
  Button,
  CardBanner,
  Checkbox,
  Chip,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useToast,
} from '@monogram/ui'
import { useState } from 'react'
import { useSelector } from 'react-redux'

export interface VisitActionProps {
  appointmentId: string
  actionLabel?: string
  action: 'checked-in' | 'completed'
  onUpdated: () => void
  onOpenChange?: (open: boolean) => void
  open?: boolean
  actionConfirmationText?: string
  actionConfirmationTitle?: string
  triggerLoading?: boolean
  isDoable?: boolean
  validationText?: string
  validationBanner?: string
  requiredSteps?: { id: string; name: string; slug: string; status: string }[]
  isCheckedIn?: boolean
  isMissingRequiredSteps?: boolean
}
const ACTION_LABELS = {
  'checked-in': 'Check in',
  completed: 'Complete',
}
const STATUS_MAP: { [key: string]: string } = {
  'checked-in': 'Checked in',
  completed: 'Completed',
}

function parseAthenaError(errorString: string) {
  try {
    // Extract the JSON part from the string
    const jsonPart = errorString.substring(errorString.indexOf('{'))
    return JSON.parse(jsonPart)
  } catch (e) {
    console.error('Failed to parse Athena error:', e)
    return null
  }
}

export const VisitAction = ({
  appointmentId,
  onUpdated,
  onOpenChange,
  open,
  actionLabel,
  triggerLoading,
  action,
  actionConfirmationText,
  actionConfirmationTitle,
  isDoable,
  validationText,
  validationBanner,
  isCheckedIn,
  isMissingRequiredSteps,
  requiredSteps = [],
}: VisitActionProps) => {
  const { featureFlags } = useSiteState()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [checkinError, setCheckinError] = useState<string | null>(null)

  const patientData = useSelector((state: RootState) => state.patient.data)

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
      const isAthenInsurranceError = json.message
        ?.toLowerCase()
        .includes('insurance')

      if (isAthenInsurranceError) {
        setCheckinError(
          'Reach out to your POD Leadership to update insurance in Athena.'
        )
        return
      }

      const athenaError = parseAthenaError(json.message || '')

      if (athenaError && athenaError.error) {
        toast({
          description: athenaError.error,
          variant: 'destructive',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
        return
      }

      toast({
        description: json.message || `Failed to ${ACTION_LABELS[action]} visit`,
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  const isAthenaCheckinFeatureEnabled = featureFlags?.ENABLE_ATHENA_CHECKIN

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (isLoading) return

        onOpenChange?.(v)
        if (v) {
          setConfirmed(false)
          setCheckinError(null)
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant={'primary'}
          className="relative"
          disabled={isLoading || triggerLoading}
        >
          {triggerLoading && <Spinner className="w-4 h-4 absolute" />}

          <span className={triggerLoading ? 'opacity-0' : 'opacity-100'}>
            {actionLabel || ACTION_LABELS[action]}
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
            {actionConfirmationTitle || actionLabel || 'Perform action'}
          </span>
        </DialogHeader>
        <div className="p-4 flex flex-col gap-4 relative">
          {isAthenaCheckinFeatureEnabled &&
            isLoading &&
            action === 'checked-in' && (
              <div className="bg-white absolute inset-0 z-10 flex items-center justify-center">
                <Spinner className="w-6 h-6 fill-black" />
              </div>
            )}

          {!isCheckedIn && (
            <CardBanner
              description={'Patient is not yet Checked-in'}
              variant="warning"
              style="compact"
            />
          )}

          {isAthenaCheckinFeatureEnabled && checkinError && (
            <CardBanner
              title="Check-in failed."
              variant="danger"
              description={checkinError}
            />
          )}

          {isAthenaCheckinFeatureEnabled &&
            action === 'checked-in' &&
            !checkinError && (
              <CardBanner
                title="HIPAA verification"
                variant="info"
                description="Success"
                content={
                  <div className="border rounded-[4px] overflow-hidden">
                    <Table>
                      <TableBody>
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-[40%] bg-site-neutral">
                            Name
                          </TableHead>
                          <TableCell className="text-md">
                            {patientData?.patientName}
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-[40%] bg-site-neutral">
                            Date of birth
                          </TableHead>
                          <TableCell className="text-md">
                            {patientData?.dateOfBirth
                              ? convertDobAndAge(
                                  new Date(patientData?.dateOfBirth)
                                )
                              : '-'}
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-[40%] bg-site-neutral border-b-0">
                            Address
                          </TableHead>
                          <TableCell className="text-md">
                            <address className="not-italic">
                              {[
                                patientData?.homeAddressStreet,
                                patientData?.homeAddressCity,
                                patientData?.homeAddressStateCode,
                                patientData?.homeAddressCountryCode,
                                patientData?.homeAddressPostalCode,
                              ]
                                .filter((item) => item)
                                .join(', ') || '-'}
                            </address>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                }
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
                  <li key={step.id} className="text-neutral-dark list-item">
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

          {isAthenaCheckinFeatureEnabled ? (
            <>
              {action === 'checked-in' && !checkinError && (
                <Checkbox
                  label="I confirm that I have verified HIPAA with patient and marking this appointment to Check-in."
                  onCheckedChange={(value) => {
                    setConfirmed(!!value)
                  }}
                />
              )}

              {!checkinError && (
                <TextHint
                  text={
                    isDoable
                      ? actionConfirmationText ||
                        `Are you sure you want to ${action} this visit?`
                      : isCheckedIn
                      ? null
                      : validationText
                  }
                />
              )}
            </>
          ) : (
            <span className="text-neutral-dark leading-[22.5px]">
              {isDoable
                ? actionConfirmationText ||
                  `Are you sure you want to ${action} this visit?`
                : isCheckedIn
                ? null
                : validationText}
            </span>
          )}
        </div>
        <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
          <DialogClose>
            <Button
              variant={'outline'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
              disabled={isLoading}
            >
              {isDoable
                ? !!checkinError
                  ? 'Continue visit navigator'
                  : 'Cancel'
                : 'Dismiss'}
            </Button>
          </DialogClose>
          {isDoable && (
            <>
              {isAthenaCheckinFeatureEnabled ? (
                !checkinError && (
                  <>
                    <Button
                      variant={'primary'}
                      className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
                      disabled={
                        isLoading || (action === 'checked-in' && !confirmed)
                      }
                      onClick={() => updateStatus(action)}
                    >
                      {isLoading && action !== 'checked-in' && (
                        <Spinner className="w-4 h-4 absolute" />
                      )}
                      <span
                        className={
                          isLoading && action !== 'checked-in'
                            ? 'opacity-0'
                            : 'opacity-100'
                        }
                      >
                        {actionLabel || ACTION_LABELS[action]}
                      </span>
                    </Button>
                  </>
                )
              ) : (
                <Button
                  variant={'primary'}
                  className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
                  disabled={isLoading}
                  onClick={() => updateStatus(action)}
                >
                  {isLoading && <Spinner className="w-4 h-4 absolute" />}
                  <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
                    {actionLabel || ACTION_LABELS[action]}
                  </span>
                </Button>
              )}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

