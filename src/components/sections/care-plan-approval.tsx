'use client'
import useFetch from '@/hooks/useFetch'
import { usePatientDetail } from '@/hooks/usePatientDetail'
import { PatientContext } from '@/providers/patient-provider'
import { useSiteState } from '@/providers/site-provider'
import { RootState } from '@/redux/store'
import { ICarePlanApprovalStatus } from '@/types/data'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import Chip from '@/components/ui/chip'
import Spinner from '@/components/ui/spinner'
// import faBolt from '@fortawesome/pro-regular-svg-icons'
// import faCircleExclamation from '@fortawesome/pro-regular-svg-icons'
// import faCopy from '@fortawesome/pro-regular-svg-icons'
// import faInfoCircle from '@fortawesome/pro-regular-svg-icons'
// @monogram/ui import removed
import axios from 'axios'
import dynamic from 'next/dynamic'
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useSelector } from 'react-redux'
const CareplanHistory = dynamic(
  () => import('./_section-components/careplan-history'),
  { ssr: false }
)
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
const Dialog = dynamic(() => import('@radix-ui/react-dialog').then((mod) => mod.Dialog), {
  ssr: false,
})
const DialogClose = dynamic(
  () => import('@radix-ui/react-dialog').then((mod) => mod.DialogClose),
  {
    ssr: false,
  }
)
const DialogContent = dynamic(
  () => import('@radix-ui/react-dialog').then((mod) => mod.DialogContent),
  {
    ssr: false,
  }
)

const DialogTitle = dynamic(
  () => import('@radix-ui/react-dialog').then((mod) => mod.DialogTitle),
  {
    ssr: false,
  }
)
const DialogTrigger = dynamic(
  () => import('@radix-ui/react-dialog').then((mod) => mod.DialogTrigger),
  {
    ssr: false,
  }
)
const Tooltip = dynamic(
  () => import('@radix-ui/react-tooltip').then((mod) => mod.Tooltip),
  {
    ssr: false,
  }
)
const TooltipContent = dynamic(
  () => import('@radix-ui/react-tooltip').then((mod) => mod.TooltipContent),
  {
    ssr: false,
  }
)
const TooltipProvider = dynamic(
  () => import('@radix-ui/react-tooltip').then((mod) => mod.TooltipProvider),
  {
    ssr: false,
  }
)
const TooltipTrigger = dynamic(
  () => import('@radix-ui/react-tooltip').then((mod) => mod.TooltipTrigger),
  { ssr: false }
)
interface CarePlanPageProps {
  showCarePlan?: boolean
  onUpdate?: (status: string) => void
}
const NO_CARE_PLAN_STATUSES = ['Update Required', 'No/New Plan']
const FIRST_APPROVAL_INSURANCES = ['Millennium', 'Agilon', 'Humana']
const FAST_APPROVAL_STATUSES = ['Pending Review CPM', 'Update Required']
function CarePlanApproval({ showCarePlan, onUpdate }: CarePlanPageProps) {
  const { featureFlags, siteSettings } = useSiteState()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { patientSummary, setCarePlanStatus } = useContext(PatientContext)
  const profile = useSelector((state: RootState) => state.user)
  const patientDetail = useSelector((state: RootState) => state.patient.data)
  const { toast } = useToast()
  const [approvalLoading, setApprovalLoading] = useState(false)
  const approvalCommentRef = useRef<HTMLTextAreaElement>(null)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const { data, isLoading, refresh } = useFetch<ICarePlanApprovalStatus>(
    `/api/care-plan/approval-status?patientId=${sfPatientId}`,
    'json',
    false
  )
  const { refreshPatient } = usePatientDetail()

  const approval = useCallback(
    (status: 'Approve' | 'Reject' | 'Submit', isFastApproval = false) => {
      setApprovalLoading(true)

      const payload: any = {
        requests: [
          {
            actionType: status,
            contextId: data?.workItem?.id,
            comments: approvalCommentRef.current?.value || '',
          },
        ],
      }

      if (isFastApproval) {
        payload.fastApproval = true
      }

      if (status == 'Approve') {
        payload.requests[0].nextApproverIds = []
      }

      if (status == 'Submit') {
        payload.requests[0].contextId = sfPatientId
        payload.requests[0].nextApproverIds = []
        payload.requests[0].contextActorId = profile?.id
        payload.requests[0].skipEntryCriteria = isFastApproval
        payload.requests[0].processDefinitionNameOrId = isFastApproval
          ? siteSettings?.CAREPLAN_FAST_PROCESS_ID
          : FIRST_APPROVAL_INSURANCES.find(
              (x) => patientDetail?.primaryInsurance.includes(x)
            ) ||
            Number(patientDetail?.riskScore) > 95 ||
            !patientDetail?.primaryInsurance
          ? siteSettings?.CAREPLAN_FIRST_PROCESS_ID
          : siteSettings?.CAREPLAN_SECOND_PROCESS_ID
      }

      const statusText =
        status == 'Approve'
          ? 'Approved'
          : status == 'Submit'
          ? 'Submitted'
          : 'Rejected'
      axios
        .post('/api/care-plan/approval', payload)
        .then(() => {
          refresh()
          setApprovalLoading(false)
          refreshPatient()
          toast({
            description:
              'Care plan ' + statusText.toLowerCase() + ' successfully',
            variant: 'success',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })

          if (showCarePlan && onUpdate) {
            setTimeout(() => {
              onUpdate('Completed')
            }, 1500)
          }
        })
        .catch((e) => {
          const message =
            e.response?.data?.[0]?.message ||
            'Failed to ' + status.toLowerCase() + ' care plan'
          setApprovalLoading(false)
          toast({
            description: message,
            variant: 'destructive',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })
        })
    },
    [data, sfPatientId, profile, patientDetail, siteSettings]
  )

  useEffect(() => {
    if (sfPatientId) refresh()
  }, [sfPatientId])

  useEffect(() => {
    if (patientDetail?.carePlanStatus) {
      setCarePlanStatus(patientDetail.carePlanStatus)
    }
  }, [patientDetail])

  const statusText = useMemo(() => {
    if (data === null) return null
    if (!data.currentStep) return 'CPM approval pending'
    if (data.currentStatus === 'Approved')
      return data.currentStep?.split(' ')[0] + ' approved'
    return data.currentStep + ' ' + data.currentStatus.toLowerCase()
  }, [data])

  const isFastApprovalEligible = useMemo(() => {
    if (patientDetail && profile)
      return (
        profile?.title?.includes('Medical Director') &&
        FAST_APPROVAL_STATUSES.includes(patientDetail?.carePlanStatus) &&
        featureFlags?.ENABLE_FAST_APPROVAL
      )
    return false
  }, [profile, patientDetail])

  // const isUserAllowedToApprove = useMemo(() => {
  //   return (
  //     profile &&
  //     data &&
  //     (isFastApprovalEligible ||
  //       profile.id == data.workItem?.originalActorId ||
  //       ((profile.title?.includes('Medical Director') ||
  //         profile.title?.includes('Clinical Performance Nurse')) &&
  //         data.currentStatus == 'Pending') ||
  //       (profile.title?.includes('Medical Director') &&
  //         data.carePlanStatus == 'Pending Review Physician') ||
  //       (profile.title?.includes('Clinical Performance Nurse') &&
  //         data.carePlanStatus == 'Pending Review CPM'))
  //   )
  // }, [profile, data, isFastApprovalEligible])

  const prefillSummary = useCallback(
    (force?: boolean) => {
      if (
        approvalCommentRef.current &&
        approvalCommentRef.current.value !== '' &&
        !force
      ) {
        setTooltipOpen(true)
        return
      }

      approvalCommentRef.current!.value = patientSummary
      approvalCommentRef.current!.focus()
    },
    [patientSummary]
  )

  const skipNote = useMemo(
    () =>
      patientDetail &&
      Number(patientDetail.riskScore) < 95 &&
      patientDetail.customer == 'Humana' &&
      patientDetail?.carePlanStatus == 'Pending Review Physician',
    [patientDetail, patientDetail]
  )

  const approveCarePlan = useMemo(() => {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant={'default'} disabled={approvalLoading}>
            {isFastApprovalEligible ? 'Fast Approval' : 'Approve'}
          </Button>
        </DialogTrigger>
        <DialogContent
          onInteractOutside={(e) => {
            e.preventDefault()
          }}
          className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
        >
          <div className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border">
            <DialogTitle>
              <span className="text-dark-green font-semibold flex gap-1 items-center">
                {isFastApprovalEligible ? (
                  <>
                    <FontAwesomeIcon icon={faBolt} className="w-3 h-3" />
                    Fast Approval
                  </>
                ) : (
                  'Approve care plan'
                )}
              </span>
            </DialogTitle>
          </div>
          <div className="p-4 flex flex-col gap-6">
            {isFastApprovalEligible && (
              <span className="p-2 flex gap-2 items-center text-warning bg-surface-warning rounded-[8px]">
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  className="text-warning w-[14px] h-[14px]"
                />
                Keep in mind, this will skip all the steps and approve the care
                plan for this patient.
              </span>
            )}
            {(patientDetail?.carePlanStatus != 'Pending Review CPM' ||
              isFastApprovalEligible) &&
            !skipNote ? (
              <span className="text-neutral-dark">
                The approval summary below will be sent to the patient and their
                community providers.
              </span>
            ) : (
              <span className="text-neutral-dark">
                You are about to approve this care plan. Do you want to proceed
                ?
              </span>
            )}
            <div className="flex flex-col gap-1">
              {(patientDetail?.carePlanStatus != 'Pending Review CPM' ||
                isFastApprovalEligible) &&
                !skipNote && (
                  <TooltipProvider>
                    <Tooltip open={tooltipOpen}>
                      <TooltipTrigger asChild>
                        <button
                          className="flex self-end gap-1 items-center text-neutral-secondary hover:text-neutral-dark"
                          onClick={() => prefillSummary()}
                        >
                          <FontAwesomeIcon icon={faCopy} className="w-3 h-3" />
                          Pre-fill Patient 360 summary below
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        align="center"
                        className="max-w-[240px]"
                      >
                        <span className="text-neutral-dark">
                          Pre filling again will remove all the edits you have
                          done to the current note.
                        </span>
                        <div className="flex justify-start gap-2 mt-2">
                          <Button
                            variant="outline"
                            className="rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max"
                            onClick={() => {
                              prefillSummary(true)
                              setTooltipOpen(false)
                            }}
                          >
                            Accept
                          </Button>

                          <Button
                            variant="outline"
                            className="rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max border-light-slate hover:border-dark-green hover:bg-white hover:text-dark-green"
                            onClick={() => {
                              setTooltipOpen(false)
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}

              {!skipNote && (
                <textarea
                  placeholder="Type your note"
                  className="h-32 w-full py-[6px] px-3 border border-light-slate rounded-[8px]"
                  ref={approvalCommentRef}
                ></textarea>
              )}

              {!skipNote &&
                patientDetail?.carePlanStatus != 'Pending Review CPM' && (
                  <span className="flex gap-1 text-neutral-secondary mt-[6px] items-center">
                    <FontAwesomeIcon icon={faInfoCircle} className="w-3 h-3" />
                    Edits made to the approval summary above will not be
                    reflected in the Patient 360 summary.
                  </span>
                )}
            </div>
          </div>
          <div className="flex justify-end items-center gap-[10px] p-4 border-t border-surface-border">
            <DialogClose>
              <Button
                variant={'outline'}
                className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                disabled={approvalLoading}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant={'secondary'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
              disabled={approvalLoading}
              onClick={() =>
                approval(
                  NO_CARE_PLAN_STATUSES.includes(
                    patientDetail?.carePlanStatus || ''
                  ) && data?.currentStatus != 'Pending'
                    ? 'Submit'
                    : 'Approve',
                  isFastApprovalEligible
                )
              }
            >
              {approvalLoading && <Spinner className="w-4 h-4" />}
              Approve plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }, [approvalLoading, tooltipOpen, prefillSummary, approval, skipNote, data])

  const rejectCarePlan = useMemo(() => {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant={'outline'}
            className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
            disabled={approvalLoading}
          >
            Reject
          </Button>
        </DialogTrigger>
        <DialogContent
          onInteractOutside={(e) => {
            e.preventDefault()
          }}
          className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
        >
          <div className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border">
            <DialogTitle>
              <span className="text-dark-green font-semibold">
                Reject care plan
              </span>
            </DialogTitle>
          </div>
          <div className="p-4 flex flex-col gap-4">
            <span className="text-neutral-dark">
              The below note will be sent back to the pod to revise the MPOC.
            </span>
            <div className="flex flex-col gap-1">
              <label className="text-neutral-dark">Rejection note</label>
              <textarea
                placeholder="Type your note"
                className="h-32 w-full py-[6px] px-3 border border-light-slate rounded-[8px]"
                ref={approvalCommentRef}
              ></textarea>
            </div>
          </div>
          <div className="flex justify-end items-center gap-[10px] p-4 space-x-0 border-t border-surface-border">
            <DialogClose>
              <Button
                variant={'outline'}
                className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                disabled={approvalLoading}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant={'secondary'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max "
              disabled={approvalLoading}
              onClick={() => approval('Reject')}
            >
              {approvalLoading && <Spinner className="w-4 h-4" />}
              Reject plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }, [approvalLoading, approval])

  const submitCarePlan = useMemo(() => {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant={showCarePlan ? 'outline' : 'default'}
            // className="text-surface-border px-[12px] py-[6px] button button--secondary"
            disabled={
              approvalLoading ||
              !NO_CARE_PLAN_STATUSES.includes(
                patientDetail?.carePlanStatus || ''
              )
            }
          >
            {showCarePlan ? 'Submit Care Plan' : 'Submit for Approval'}
          </Button>
        </DialogTrigger>
        <DialogContent
          onInteractOutside={(e) => {
            e.preventDefault()
          }}
          className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
        >
          <div className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border">
            <DialogTitle>
              <span className="text-dark-green font-semibold">
                Submit care plan
              </span>
            </DialogTitle>
          </div>
          <div className="p-4 flex flex-col gap-4">
            {/* <span className="text-neutral-dark">
              The below note will be sent back to the pod to revise the MPOC.
            </span> */}
            <div className="flex flex-col gap-1">
              <label className="text-neutral-dark">Submission note</label>
              <textarea
                placeholder="Type your note"
                className="h-32 w-full py-[6px] px-3 border border-light-slate rounded-[8px]"
                ref={approvalCommentRef}
              ></textarea>
            </div>
          </div>
          <div className="flex justify-end items-center gap-[10px] p-4 space-x-0 border-t border-surface-border">
            <DialogClose>
              <Button
                variant={'outline'}
                className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                disabled={approvalLoading}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant={'default'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max text-surface-border"
              disabled={approvalLoading}
              onClick={() => approval('Submit')}
            >
              {approvalLoading && <Spinner className="w-4 h-4" />}
              Submit for Approval
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }, [approvalLoading, approval])

  if (showCarePlan) {
    return submitCarePlan
  }
  if (isLoading) {
    return (
      <div className="w-full max-w-[1440px] mx-auto rounded-sm">
        <div className="mt-6 h-[60px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
      </div>
    )
  }

  // if (data === null) return null

  return (
    <div className="w-full max-w-[1440px] mx-auto">
      <div className="mt-6 gap-2 bg-white p-4 w-full flex flex-col justify-start patientconsent rounded-[4px] border border-light-slate">
        <div className="flex gap-2 flex-col justify-start">
          <span className="text-dark-green patient text-[14px] whitespace-nowrap font-semibold">
            Care plan status
          </span>
          <div className="flex gap-2 items-center flex-wrap">
            {patientDetail ? (
              <Chip
                variant={
                  patientDetail?.carePlanStatus === 'Approved'
                    ? 'success'
                    : patientDetail?.carePlanStatus === 'Update Required'
                    ? 'warning'
                    : patientDetail?.carePlanStatus === 'Pending Review CPM' ||
                      patientDetail?.carePlanStatus ===
                        'Pending Review Physician'
                    ? 'info'
                    : patientDetail?.carePlanStatus === 'No/New Plan'
                    ? 'default'
                    : 'neutral'
                }
                className="whitespace-nowrap"
              >
                {patientDetail?.carePlanStatus}
              </Chip>
            ) : null}
            <CareplanHistory patientId={sfPatientId!} />
          </div>
        </div>

        {isFastApprovalEligible && (
          <div className="flex gap-2 items-center flex-wrap">
            {approveCarePlan}
          </div>
        )}

        {profile &&
          data?.workItem != null &&
          data?.workItem.id != null &&
          // isUserAllowedToApprove &&
          // !isFastApprovalEligible &&
          data?.currentStatus == 'Pending' && (
            <div className="flex gap-2 items-center flex-wrap">
              {approveCarePlan}
              {rejectCarePlan}
            </div>
          )}
        {profile &&
          patientDetail?.enrollmentStatus === 'Enrolled' &&
          !isFastApprovalEligible &&
          (!data || data?.workItem == null) &&
          // (!data || data?.currentStatus != 'Pending') &&
          NO_CARE_PLAN_STATUSES.includes(
            patientDetail?.carePlanStatus || ''
          ) && (
            <div className="flex gap-2 items-center flex-wrap">
              {submitCarePlan}
            </div>
          )}
      </div>
    </div>
  )
}

export default CarePlanApproval

