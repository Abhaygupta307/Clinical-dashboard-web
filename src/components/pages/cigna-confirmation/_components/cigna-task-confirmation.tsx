'use client'
import SelectBox from '@/components/ui/select-box'
import useScreenSize from '@/hooks/useScreenSize'
import { cn } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { useCreateCignaTaskConfirmationMutation } from '@/services/create-cigna-task-confirmation'
import { useCreateCignaTaskConfirmationV3Mutation } from '@/services/create-cigna-task-confirmation-v3'
import {
  OPTIONS_LAST_CIGNA_PATIENT_RESPONSE,
  OPTIONS_LAST_CIGNA_PATIENT_RESPONSE_MARKET_OVERLAP,
} from '@/statics/constants'
// import {
//   Button,
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTrigger,
//   HintComponent,
//   Spinner,
//   useToast,
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

const CignaTaskConfirmation = ({ onSuccess }: { onSuccess: () => void }) => {
  const dialogRef = useRef<HTMLInputElement>(null)
  const user = useSelector((state: RootState) => state.user)
  const patientId = useSelector((state: RootState) => state.patient.id)
  const patientAttributeId = useSelector(
    (state: RootState) => state.patient.data?.patientAttributeId
  )
  const cignaPatientResponse = useSelector(
    (state: RootState) => state.patient.data?.cignaPatientResponse
  )
  const cignaTaskCount = useSelector(
    (state: RootState) => state.patient.data?.cignaTaskCount
  )
  const marketOverlap = useSelector(
    (state: RootState) => state.patient.data?.marketOverlap
  )

  const save = useCreateCignaTaskConfirmationMutation()
  const saveV3 = useCreateCignaTaskConfirmationV3Mutation()

  const { toast } = useToast()
  const [isAcceptTerms, setIsAcceptTerms] = useState(false)
  // const [comment, setComment] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [lastCignaPatientResponse, setLastCignaPatientResponse] = useState('')

  const [sw, sh] = useScreenSize()
  const [noteExpanded, setNoteExpanded] = useState(false)

  const [height, setHeight] = useState(0)
  const adaptHeight = () => {
    if (dialogRef.current) {
      const rect = dialogRef.current.getBoundingClientRect()
      const viewportHeight = window.innerHeight

      const spaceBelow = viewportHeight - rect.bottom
      // const spaceAbove = rect.top

      setHeight(spaceBelow - 16)
    }
  }

  useEffect(() => {
    if (
      modalOpen &&
      cignaPatientResponse &&
      cignaPatientResponse === 'AEP Change Communicated'
    ) {
      setLastCignaPatientResponse(cignaPatientResponse)
    } else {
      setLastCignaPatientResponse('')
    }
    if (modalOpen) {
      setTimeout(() => {
        adaptHeight()
      }, 500)
    }
  }, [cignaPatientResponse, modalOpen])

  const OPTIONS = useMemo(() => {
    if (marketOverlap === 'No Market Overlap') {
      return OPTIONS_LAST_CIGNA_PATIENT_RESPONSE_MARKET_OVERLAP
    }
    return OPTIONS_LAST_CIGNA_PATIENT_RESPONSE
  }, [marketOverlap])

  const onConfirm = async () => {
    try {
      await saveV3.mutateAsync({
        userId: user.id,
        patientId: patientId!,
        patientAttributeId: patientAttributeId!,
        cignaPatientResponse: lastCignaPatientResponse,
        cignaTaskCount,
      })
      toast({
        description:
          'Cigna HealthSpring Communication task logged successfully.',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      setModalOpen(false)
      onSuccess()
    } catch (error) {
      toast({
        description: 'Failed to log Cigna HealthSpring Communication task',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  const note = useMemo(() => {
    return marketOverlap === 'No Market Overlap'
      ? [
          <p key="note1">
            We have enjoyed being part of your care. Unfortunately, Monogram
            will no longer be an in-network provider for Cigna HealthSpring next
            year. This means that as of January 2026, Cigna HealthSpring members
            are no longer able to receive services and support from Monogram. We
            will continue to provide service through end of year and will make
            every effort to ensure a smooth transition with your future care
            team.
          </p>,
        ]
      : (cignaTaskCount || 0) > 0 &&
        cignaPatientResponse !== 'Did not review with Patient'
      ? [
          <p key="note2">
            You let us know that you might be interested in changing health
            plans to keep Monogram support. Have you started the process of
            changing health plans? As a reminder, I can forward you to the
            internal Monogram team who can further assist or you can reach out
            directly to an independent broker at 833-440-1303.
          </p>,
          <p key="note2-1">
            Available health plan: <strong>{marketOverlap}</strong>
          </p>,
        ]
      : [
          <p key="note3">
            We have enjoyed being part of your care. Unfortunately, Monogram
            will no longer be an in-network provider for Cigna HealthSpring next
            year. This means that as of January 2026, Cigna HealthSpring members
            are no longer able to receive services and support from Monogram.
          </p>,
          <p key="note3-1">
            The good news is that you have options that can help you keep
            Monogram Health. In your area, Monogram Health is in-network with{' '}
            <strong>{marketOverlap}</strong>. If you&lsquo;d like to learn more,
            please reach out directly to the Monogram team at 855-477-5073 or an
            independent broker at 833-440-1303 who can further assist.
          </p>,
          <p key="note3-2">
            Note - we cannot guarantee you will be able to retain Monogram
            services with another health plan as each agreement has differing
            qualifying criteria. From internal analysis, we can say with a high
            degree of confidence you&lsquo;d likely be able to retain
            Monogram&lsquo;s services into 2026 across{' '}
            <strong>{marketOverlap}</strong>.
          </p>,
        ]
  }, [cignaPatientResponse, marketOverlap, cignaTaskCount])

  const isOverflowing = Number(sh || 0) < 580

  return (
    <Dialog open={modalOpen} onOpenChange={setModalOpen}>
      <DialogTrigger asChild>
        <Button variant={'link'}>Log activity</Button>
      </DialogTrigger>
      <DialogContent
        onInteractOutside={(e) => {
          e.preventDefault()
        }}
        className={cn([
          'p-0 gap-0 w-[620px] max-w-[620px] top-[5%]',
          'w-[65%] max-w-[65%] max-h-[90%] flex flex-col',
          !isOverflowing ? 'overflow-visible' : 'overflow-hidden',
        ])}
      >
        <DialogHeader
          title="Approve care plan"
          className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border rounded"
        >
          <span className="text-dark-green font-semibold">
            Cigna HealthSpring Communication
          </span>
        </DialogHeader>
        <div
          className={cn(
            'flex flex-col gap-4 relative z-10',
            isOverflowing ? 'overflow-auto' : ''
          )}
        >
          <span className="text-neutral-dark flex flex-col gap-2 pt-4 px-4">
            {isOverflowing && note.length > 2 ? (
              <div className="relative">
                <div className={cn('space-y-4')}>{note.slice(0, 2)}</div>
                <div
                  className={cn(
                    'grid grid-rows-[0fr] opacity-0 transition duration-300',
                    noteExpanded && 'grid-rows-[1fr] opacity-100 mt-4'
                  )}
                >
                  <div className={cn(noteExpanded ? '' : 'overflow-hidden')}>
                    {note.slice(2)}
                  </div>
                </div>
              </div>
            ) : (
              note
            )}

            {isOverflowing && note.length > 2 && (
              <Button
                variant="link"
                className="h-auto"
                onClick={() => {
                  setNoteExpanded(!noteExpanded)
                }}
              >
                {!noteExpanded ? 'See more' : 'See less'}
              </Button>
            )}
          </span>
          <div className="mt-4 pb-4 px-4">
            <SelectBox
              ref={dialogRef}
              placeholder="Select an option"
              label="Last Cigna Patient Response"
              optionWrapperStyle={{
                height: `max-content`,
                maxHeight: `min(230px, ${height < 44 ? 44 : height}px)`,
              }}
              options={OPTIONS}
              selected={OPTIONS.filter(
                (o) => o.id === lastCignaPatientResponse
              )}
              onChange={(value) => {
                setLastCignaPatientResponse(value[0].id)
              }}
            ></SelectBox>

            {/* {['Unsure', 'Interest in Changing'].includes(
              lastCignaPatientResponse
            ) ? (
              <HintComponent
                title={`${
                  cignaTaskCount ?? 0
                }/3 responses given. This action will not be
                required after the 3 response are recorded.`}
                className="mt-2"
              />
            ) : !lastCignaPatientResponse ||
              lastCignaPatientResponse ===
                'Did not review with Patient' ? null : (
              <HintComponent
                title="No further action needed."
                className="mt-2"
              />
            )} */}
          </div>

          {
            // <Checkbox
            //   label={`I, ${user.name}, confirm that I relayed the above message to the Patient today.`}
            //   onCheckedChange={(checked) => {
            //     setIsAcceptTerms(!!checked)
            //   }}
            // />
            // {isAcceptTerms && (
            //   <Textarea
            //     onChange={(event) => setComment(event.target.value)}
            //     appendErrorDom={false}
            //     label="Comments"
            //   />
            // )}
            <DialogFooter className="flex justify-end items-center p-4 border-t border-surface-border sticky bottom-0 bg-white">
              <DialogClose asChild>
                <Button
                  variant={'outline'}
                  className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                  disabled={saveV3.isPending}
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                variant={'primary'}
                className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                // disabled={save.isPending || !isAcceptTerms}
                disabled={saveV3.isPending || !lastCignaPatientResponse}
                onClick={onConfirm}
              >
                {saveV3.isPending && <Spinner className="w-4 h-4" />}
                Save changes
              </Button>
            </DialogFooter>
          }
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CignaTaskConfirmation

