'use client'
import ScrollableNavigation from '@/components/scrollable-navigation'
import { useContainer } from '@/hooks/useContainer'
import useFetch from '@/hooks/useFetch'
import { useSignalR } from '@/hooks/useSignalR'
import { useUrls } from '@/hooks/useUrls'
import { cn, featureFlag } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { useSiteState } from '@/providers/site-provider'
import { RootState } from '@/redux/store'
import {
  getResourceType,
  helpTextSteps,
  stepRequirementCategory,
} from '@/statics/constants'
// import {
//   faArrowUpRightFromSquare,
//   faCheckCircle,
//   faCircleCheck,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useSelector } from 'react-redux'
import { ClinicianWorkingAsSwitcher } from '../clinician-working-as-switcher'
import CignaConfirmation from '../pages/cigna-confirmation'
import { AssessmentSection } from './_section-components/assessment-section'
import { BasicVisitSection } from './_section-components/basic-visit-section'
import { CareGoals } from './_section-components/care-goals'
import { ClinicalInterventionSdoh } from './_section-components/clinical-intervention-sdoh'
import { ExternalVisitSection } from './_section-components/external-visit-section'
import { ImportSection } from './_section-components/import-section'
import { Medication } from './_section-components/medication'
import { ObtainConsentSection } from './_section-components/obtain-consent-section'
import PageTitle from './_section-components/page-title'
import { ReviewLabs } from './_section-components/review-labs'
import { ScheduleVisitSection } from './_section-components/schedule-visit-section'
import { SubmitCarePlan as SubmitCarePlanOld } from './_section-components/submit-careplan-old'
import { SubmitCarePlan as SubmitCarePlan } from './_section-components/submit-careplan'
import { UpdateSDoH } from './_section-components/update-sdoh'
import { useGetPatientNextFollowUpQuery } from '@/services/next-follow-up-query'
import { format, parse } from 'date-fns'
import { PageHeader } from '../page-header'
import { PageHeaderInfo } from '../page-header/info'
import { TextHint } from '../text-hint'

const VisitGuidePage = dynamic(() => import('@/components/visit-guide'), {
  ssr: false,
})
const VisitAction = dynamic(
  () =>
    import('./_section-components/visit-action').then((mod) => mod.VisitAction),
  { ssr: false }
)
const VisitGuide = () => {
  const { sfUrl } = useUrls()
  const { featureFlags } = useSiteState()
  const searchParams = useSearchParams()
  const { isScrolled, handleScroll } = useContainer()
  const patientId = useSelector((state: RootState) => state.patient.id)
  const [currentStep, setCurrentStep] = useState<string>('check-in')
  const { toast } = useToast()
  const [list, setList] = useState<
    {
      id: string
      name: string
      slug: string
      status: string
      statusOrigin: string
    }[]
  >([])
  const { setVisitNavigatorCompleted } = useContext(PatientContext)

  const [cignaBannerHeight, setCignaBannerHeight] = useState(0)
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [lastAction, setLastAction] = useState<string>()

  useEffect(() => {
    // watch for resize of cigna banner
    const banner = document.getElementById('cigna-confirmation-banner')
    if (banner) {
      let offsetHeight = banner.offsetHeight
      if (offsetHeight > 0) {
        offsetHeight += 52
      }

      setCignaBannerHeight(offsetHeight)
      const resizeObserver = new ResizeObserver((entries) => {
        for (let entry of entries) {
          let height = entry.contentRect.height
          if (height > 0) {
            height += 52
          }

          setCignaBannerHeight(height)
        }
      })
      resizeObserver.observe(banner)
      return () => {
        resizeObserver.unobserve(banner)
      }
    }
  }, [])

  // const {
  //   data,
  //   error,
  //   refetch: refresh,
  //   isLoading,
  //   isFetching,
  // } = useQuery<{
  //   workPlanId: string
  //   isCompleted: boolean
  //   checklist: { id: string; name: string; slug: string; status: string }[]
  //   appointment: any
  // }>({
  //   queryKey: ['visit-guide', searchParams.get('sfvisit')],
  //   queryFn: async () => {
  //     const res = await fetch(
  //       `/api/workplan/checklist?visitId=${searchParams.get('sfvisit')}`
  //     )
  //     if (!res.ok) {
  //       throw new Error('Failed to fetch visit guide data')
  //     }
  //     return res.json()
  //   },
  //   refetchOnWindowFocus: true,
  //   refetchOnReconnect: true,
  //   enabled: false,
  //   staleTime: 0,
  // })

  // todo: why usequery not working
  const { data, isLoading, refresh, refreshAsync, error } = useFetch<{
    workPlanId: string
    isCompleted: boolean
    checklist: { id: string; name: string; slug: string; status: string }[]
    appointment: any
  }>(
    `/api/workplan/checklist?visitId=${searchParams.get('sfvisit')}`,
    'json',
    false
  )

  const refreshControllerRef = useRef<{ abort: () => void } | null>(null)
  const [vnState, setVNState] = useState<'idle' | 'loading' | 'ready'>('idle')

  const resource = getResourceType(data?.appointment?.resourceType)
  const isSW = resource?.isSW

  const hasScheduleFollowUpSDOHTask = data?.checklist.some((task) =>
    task.slug.includes('schedule-follow-up-visit-if-any-sdoh-remains-open')
  )

  const patientNextFollowUpQuery = useGetPatientNextFollowUpQuery(
    { patientId: patientId! },
    { enabled: !!patientId && isSW && hasScheduleFollowUpSDOHTask }
  )

  const [checklistStatus, setChecklistStatus] = useState<{
    [name: string]: string
  }>({})

  const executeUpdateTaskStatus = useCallback(
    (id: string, status: string) => {
      const task = list.find((item) => item.id === id)
      if (task) {
        handleUpdateTask(task.slug, status)
        toast({
          description: task?.name + ' updated successfully',
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
      }
    },
    [list]
  )

  const executeMessage = async (message: any) => {
    if (
      message?.Event === 'refresh-workplan-steps' &&
      message?.ServiceAppointmentId == data?.appointment?.appointmentId
    ) {
      setVNState('loading')
      startTryRefresh(5)
      return
    }

    executeUpdateTaskStatus(message.Id, message.Status)
  }

  const handleIncomingMessage = (messages: any) => {
    if (Array.isArray(messages)) {
      messages.forEach(executeMessage)
    } else {
      executeMessage(messages)
    }
  }

  const { start, connection, stop } = useSignalR({
    onMessage: handleIncomingMessage,
    onConnectionStarted() {
      console.info('Connection started')
    },
    onConnectionStopped() {
      console.info('Connection stopped')
    },
  })

  // @ts-ignore
  const tryRefresh = async (
    retries = 20,
    controller?: { aborted: boolean }
  ) => {
    if (controller?.aborted) return

    const { data, setData, setError } = await refreshAsync()

    if (controller?.aborted) return

    if (!data?.workPlanId && retries > 0) {
      await new Promise((r) => setTimeout(r, 2000))
      return tryRefresh(retries - 1, controller)
    }

    if (data?.workPlanId) {
      setData(data)
      setError(null)
    } else {
      setData(null)
      setError({ error: 'Retry limit exceeded.' })
    }

    setVNState('ready')
    setTimeout(() => {
      setVNState('idle')
    }, 1000)
  }

  const startTryRefresh = (retries: number) => {
    if (refreshControllerRef.current) {
      refreshControllerRef.current.abort()
    }

    const controller = {
      aborted: false,
      abort: () => {
        controller.aborted = true
      },
    }
    refreshControllerRef.current = controller

    tryRefresh(retries, controller).finally(() => {
      if (refreshControllerRef.current === controller) {
        refreshControllerRef.current = null
      }
    })
  }

  useEffect(() => {
    if (data && data.checklist) {
      const filteredChecklist = data.checklist
      const checklist: { [name: string]: string } = {}
      filteredChecklist.forEach((task) => {
        checklist[task.slug] = task.status
      })
      setVisitNavigatorCompleted(data.isCompleted)
      setChecklistStatus(checklist)
      setList(
        filteredChecklist.map((item: any) => ({
          ...item,
          statusOrigin: item.status,
        }))
      )
    }

    if (data && data.appointment) {
      if (
        ![
          'Scheduled',
          'None',
          'Cannot Complete',
          'Canceled',
          'Enroute',
        ].includes(data?.appointment.status) &&
        lastAction !== 'checked-in'
      ) {
        setCurrentStep('documentation')
      }
    }
  }, [data])

  useEffect(() => {
    refresh()
    return () => {
      if (connection) {
        stop()
      }
    }
  }, [])

  const renderSkeletonContent = () => {
    return (
      <>
        <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm mt-6"></div>
        <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm mt-6"></div>
        <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm mt-6"></div>
        <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm mt-6"></div>
        <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm mt-6"></div>
        <div className="h-[220px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm mt-6"></div>
      </>
    )
  }

  useEffect(() => {
    if (!isLoading && list.length > 0) {
      start()
    }
  }, [list, isLoading])

  const handleUpdateTask = (slug: string, status: string) => {
    const temp = { ...checklistStatus }
    temp[slug] = status
    const listTemp = [...list]
    const task = listTemp.find((item) => item.slug === slug)
    if (task) {
      task.status = status
    }
    setList(listTemp)
    setChecklistStatus(temp)
  }

  const getWorkplanStepHelpText = (slug: string) => {
    if (slug.includes('complete-medication-review')) {
      return helpTextSteps(
        data?.appointment.type,
        data?.appointment.resourceType
      )['complete-medication-review']
    }
    if (
      [
        'complete-medication-reconciliation',
        'complete-medication-reconciliation-in-p360',
      ].some((s) => slug?.includes(s))
    ) {
      return helpTextSteps(
        data?.appointment.type,
        data?.appointment.resourceType
      )['complete-medication-reconciliation']
    }

    return helpTextSteps(data?.appointment.type)[
      slug as keyof typeof helpTextSteps
    ]
  }

  const visitDocumentation = useMemo(() => {
    if (!isLoading && !data) {
      return null
    }

    if (vnState === 'loading') {
      return <Loader />
    }

    if (vnState === 'ready') {
      return <Success />
    }

    return (
      <div className="px-4 flex gap-4 mx-auto items-start flex-row-reverse">
        <ScrollableNavigation
          isLoading={isLoading}
          data={{
            ...data,
            checklist: list,
          }}
          error={error}
          checklistStatus={checklistStatus}
          refresh={refresh}
        >
          {data?.appointment?.appointmentId &&
            data?.appointment?.status != 'Completed' && (
              <div className="flex flex-col gap-4 max-w-[760px] mx-auto bg-white p-4 mt-2">
                <ClinicianWorkingAsSwitcher
                  variant="compact"
                  defaultRole={data?.appointment.clinicianWorkingAs}
                  appointmentId={data?.appointment.appointmentId}
                  onSuccess={({ currentStatus, nextStatus }) => {
                    setVNState('loading')

                    if (featureFlags?.ENABLE_RETRY_CLINICIAN_WORKING_AS) {
                      startTryRefresh(20)
                    } else {
                      const sameStatus =
                        currentStatus?.split('-')[1]?.trim() ===
                        nextStatus?.split('-')[1]?.trim()

                      if (
                        data.appointment.status == 'Completed' ||
                        sameStatus
                      ) {
                        startTryRefresh(5)
                      }
                    }
                  }}
                />
              </div>
            )}
        </ScrollableNavigation>
        <div className="flex-1 w-[634px] flex flex-col mb-10 max-h-full">
          {isLoading || !list ? (
            renderSkeletonContent()
          ) : list ? (
            <>
              {/* put all right side content here */}
              {list.map((task, index) => {
                if (task.slug.includes('import-')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ImportSection
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }

                if (task.slug.includes('complete-enrollment-assessment')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <AssessmentSection
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps()['complete-enrollment-assessment']
                        }
                      />
                    </section>
                  )
                }

                if (task.slug.includes('complete-rn-physical-assessment')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <AssessmentSection
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(data?.appointment.type)[
                            'complete-rn-physical-assessment'
                          ]
                        }
                      />
                    </section>
                  )
                }

                if (
                  task.slug.includes('complete-patient-evaluation-assessment')
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <AssessmentSection
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(
                            data?.appointment.type,
                            data?.appointment.resourceType
                          )['complete-patient-evaluation-assessment']
                        }
                      />
                    </section>
                  )
                }

                if (task.slug.includes('assessment')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <AssessmentSection
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }

                if (task.slug.includes('complete-medication-review')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <Medication
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }

                if (
                  [
                    'complete-medication-reconciliation',
                    'complete-medication-reconciliation-in-p360',
                  ].some((slug) => task.slug?.includes(slug))
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <Medication
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(
                            data?.appointment.type,
                            data?.appointment.resourceType
                          )['complete-medication-reconciliation']
                        }
                      />
                    </section>
                  )
                }

                if (task.slug?.includes('review-care-goal-prioritization')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <CareGoals
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(data?.appointment.type)[
                            'review-care-goal-prioritization-and-documentation'
                          ]
                        }
                      />
                    </section>
                  )
                }

                if (
                  task.slug?.includes('create') &&
                  task.slug?.includes('prioritize-care-goal')
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <CareGoals
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps()['create-and-prioritize-care-goal']
                        }
                      />
                    </section>
                  )
                }

                if (
                  [
                    'prioritize-care-goal',
                    'complete-care-goal',
                    'review-care-goal',
                  ].some((slug) => task.slug?.includes(slug))
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <CareGoals
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }
                if (
                  [
                    'review-results-and-vitals',
                    'reviewadd-labs',
                    'review-and-enter-results-and-vitals',
                  ].some((slug) => task.slug?.includes(slug))
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ReviewLabs
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(
                            data?.appointment.type,
                            data?.appointment.resourceType
                          )['review-and-enter-results-and-vitals']
                        }
                      />
                    </section>
                  )
                }

                if (task.slug?.includes('update-sdohs')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <UpdateSDoH
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(
                            data?.appointment.type,
                            data?.appointment.resourceType
                          )['update-sdohs']
                        }
                      />
                    </section>
                  )
                }
                if (task.slug?.includes('review-and-update-sw-ci-tasks')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ClinicalInterventionSdoh
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpTexts={
                          helpTextSteps(
                            data?.appointment.type,
                            data?.appointment.resourceType
                          )['review-and-update-sw-ci-tasks']
                        }
                      />
                    </section>
                  )
                }
                if (
                  task.slug.includes('complete-clinical-note') ||
                  task.slug.includes('complete-clinical-visit-note') ||
                  task.slug.includes('complete-clinical-summary')
                ) {
                  const texts = task.slug.includes('complete-clinical-summary')
                    ? helpTextSteps(
                        data?.appointment.type,
                        data?.appointment.resourceType
                      )['complete-clinical-summary-clinical-note']
                    : helpTextSteps(
                        data?.appointment.type,
                        data?.appointment.resourceType
                      )['complete-clinical-note']

                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ExternalVisitSection
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        helpTexts={texts}
                        isWorkplanCompleted={data?.isCompleted}
                        redirectUrl={sfUrl.clinicalNote(patientId!)}
                        actionLabel="Create Note"
                        title={task.name}
                      />
                    </section>
                  )
                }

                if (
                  task.slug?.includes('schedule-patient') ||
                  task.slug?.includes('schedule-follow-up') ||
                  task.slug?.includes('scheduled-patient')
                ) {
                  const resource = getResourceType(
                    data?.appointment?.resourceType
                  )
                  const isRN = resource?.isRN
                  const isAPP = resource?.isAPP
                  const isSW = resource?.isSW
                  const showHelpText = isRN || isAPP

                  const isSWAndSDoHOpen =
                    isSW &&
                    task.slug?.includes(
                      'schedule-follow-up-visit-if-any-sdoh-remains-open'
                    )

                  let helpText = showHelpText
                    ? 'If no next Social Worker visit is scheduled, please schedule a Social Worker visit if your patient now has an open SDoH or any other social needs the patient needs addressed.'
                    : ''

                  if (isSWAndSDoHOpen) {
                    helpText = helpTextSteps(
                      data?.appointment.type,
                      data?.appointment.resourceType
                    )[task.slug as keyof typeof helpTextSteps]
                  }

                  // expected March 15, 2025
                  const nextDueDate = patientNextFollowUpQuery.data?.lastDueDate
                    ? 'Next Follow-up Due: ' +
                      format(
                        parse(
                          patientNextFollowUpQuery.data?.lastDueDate,
                          'yyyy-MM-dd',
                          new Date()
                        ),
                        'MMMM d, yyyy'
                      )
                    : 'No upcoming SDOH follow-up visits scheduled'

                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ScheduleVisitSection
                        bannerDescription={
                          isSWAndSDoHOpen ? nextDueDate : undefined
                        }
                        task={task}
                        statusOrigin={data!.checklist[index]?.status}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        helpText={helpText}
                      />
                    </section>
                  )
                }
                if (task.slug?.includes('submit-care-plan')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      {featureFlags?.ENABLE_SUBMIT_CAREPLAN_UPDATE ? (
                        <SubmitCarePlan
                          task={task}
                          onUpdate={(status) =>
                            handleUpdateTask(task.slug, status)
                          }
                          isWorkplanCompleted={data?.isCompleted}
                        />
                      ) : (
                        <SubmitCarePlanOld
                          task={task}
                          onUpdate={(status) =>
                            handleUpdateTask(task.slug, status)
                          }
                          isWorkplanCompleted={data?.isCompleted}
                        />
                      )}
                    </section>
                  )
                }
                if (
                  ['obtain-consent-if-invalid', 'obtain-consent'].some(
                    (slug) => task.slug?.includes(slug)
                  )
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ObtainConsentSection
                        task={task}
                        helpTextSteps={
                          helpTextSteps(
                            data?.appointment.type,
                            data?.appointment.resourceType
                          )[task.slug as keyof typeof helpTextSteps]
                        }
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                        statusOrigin={data!.checklist[index]?.status}
                      />
                    </section>
                  )
                }
                if (task.slug.includes('clinical-intervention')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <BasicVisitSection
                        task={task}
                        helpTextSteps={getWorkplanStepHelpText(task.slug)}
                        requirementCategory={stepRequirementCategory[task.slug]}
                        isWorkplanCompleted={data?.isCompleted}
                        statusOrigin={data!.checklist[index]?.status}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        completeActionComponent={(updateStatus, isLoading) => (
                          <a
                            className={cn([
                              'button button--outline self-start',
                            ])}
                            onClick={() => updateStatus('Completed')}
                            href={sfUrl.patientClinicalIntervention(patientId!)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FontAwesomeIcon
                              icon={faArrowUpRightFromSquare}
                              className="w-[10px] h-[10px]"
                            />
                            Review Clinical Intervention
                          </a>
                        )}
                      />
                    </section>
                  )
                }
                return (
                  <section key={index} id={task.slug} className="pt-4">
                    <BasicVisitSection
                      task={task}
                      helpTextSteps={getWorkplanStepHelpText(task.slug)}
                      requirementCategory={stepRequirementCategory[task.slug]}
                      isWorkplanCompleted={data?.isCompleted}
                      statusOrigin={data!.checklist[index]?.status}
                      onUpdate={(status) => handleUpdateTask(task.slug, status)}
                    />
                  </section>
                )
              })}
            </>
          ) : null}
        </div>
        {/* {isLoading ? null : (
          <SaveWorkplan
            tasks={list}
            isCompleted={!!data?.isCompleted}
            onWorkplanSaved={() => {
              refresh()
            }}
            onDiscard={() => {
              handleDiscardState()
            }}
          />
        )} */}
      </div>
    )
  }, [
    data,
    checklistStatus,
    list,
    vnState,
    error,
    patientNextFollowUpQuery.data,
  ])

  const visitInfo = useMemo(() => {
    if (!data || !data.appointment) return null

    const localizedStartTime = data.appointment.scheduledStartTime
      ? format(data.appointment.scheduledStartTime, 'MM/dd/yyyy h:mm aa')
      : ''

    return (
      <div className="flex gap-4 text-neutral-secondary">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <HintComponent title={localizedStartTime} />
            </TooltipTrigger>
            <TooltipContent className="z-[102]" align="center" side="bottom">
              <span className="text-neutral-secondary">
                Visit date and time
              </span>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <HintComponent title={data.appointment.type} />
            </TooltipTrigger>
            <TooltipContent className="z-[102]" align="center" side="bottom">
              <span className="text-neutral-secondary">Visit type</span>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    )
  }, [data])

  if (error) {
    // const { message, cause } = error
    // console.error('Error fetching visit guide data:', error)
    // if (cause == '404') {
    //   return (
    //     <div className="max-w-[574px] mt-8 mx-auto flex flex-col gap-4">
    //       <VisitGuidePage />
    //     </div>
    //   )
    // }
    return (
      <div className="max-w-[574px] mt-8 mx-auto flex flex-col gap-4">
        <VisitGuidePage />
      </div>
    )
  }

  const localizedStartTime = data?.appointment.scheduledStartTime
    ? format(data?.appointment.scheduledStartTime, 'MM/dd/yyyy h:mm aa')
    : ''

  return (
    <div
      onScroll={handleScroll}
      className="relative group flex flex-col overflow-y-auto scroll-hide scroll-smooth"
      data-parent-scroll={isScrolled}
      style={{
        maxHeight: 'calc(100vh - var(--patient-banner-height))',
      }}
    >
      {featureFlags?.ENABLE_NEW_PAGE_HEADER ? (
        <PageHeader
          title="Visit Navigator"
          rightComponent={
            <PageHeaderInfo>
              <TextHint
                noIcon
                text={'Visit date and time: ' + localizedStartTime}
              />
              <TextHint
                noIcon
                text={'Visit type: ' + data?.appointment?.type || '-'}
              />
            </PageHeaderInfo>
          }
        />
      ) : (
        <PageTitle title="Visit Navigator" actionComponent={visitInfo} />
      )}

      <Card
        className={cn(
          'mb-4 px-6 py-4',
          cignaBannerHeight > 0
            ? 'block'
            : 'absolute pointer-events-none opacity-0'
        )}
      >
        <div id="cigna-confirmation-banner">
          <CignaConfirmation />
        </div>
      </Card>
      <Tabs
        className="w-full rounded-sm max-h-max overflow-hidden"
        value={currentStep}
        onValueChange={(v) => {
          setLastAction(undefined)
          setCurrentStep(v)
        }}
      >
        <TabsList className="flex gap-0 m-0 w-full border-none shadow-none">
          <TabsTrigger
            value="check-in"
            className={cn([
              'flex-1 font-normal data-[state=active]:font-normal',
              'justify-start pl-12 py-4 gap-4',
              'data-[state=active]:border-b-[1px] border-transparent border-b-[1px] hover:border-b-[1px]',
            ])}
          >
            1. Check-in to the visit
            {['Scheduled', 'None', 'Enroute'].includes(
              data?.appointment.status
            ) ? (
              <Chip variant="info" indicator={true}>
                Current
              </Chip>
            ) : data ? (
              <FontAwesomeIcon
                icon={faCircleCheck}
                className="text-light-green w-[14px] h-[14px]"
              />
            ) : null}
          </TabsTrigger>
          <TabsTrigger
            value="documentation"
            className={cn([
              'flex-1 font-normal data-[state=active]:font-normal',
              'justify-start pl-12 py-4 gap-4',
              'data-[state=active]:border-b-[1px] border-transparent border-b-[1px] hover:border-b-[1px]',
            ])}
          >
            2. Service appointment & Visit documentation
            {['Scheduled', 'None', 'Cannot Complete', 'Enroute'].includes(
              data?.appointment.status
            ) ? (
              <Chip variant="warning" indicator={false}>
                Pending
              </Chip>
            ) : data?.isCompleted ? (
              <FontAwesomeIcon
                icon={faCircleCheck}
                className="text-light-green w-[14px] h-[14px]"
              />
            ) : data ? (
              <Chip variant="info" indicator>
                Current
              </Chip>
            ) : null}
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="check-in"
          style={{
            // height: cignaConfirmationOpen
            //   ? 'calc(100vh - 260px - 169px)'
            //   : 'calc(100vh - 260px)',
            height: `calc(100vh - 133px - var(--patient-banner-height) - ${
              cignaBannerHeight || 0
            }px)`,
          }}
          className="rounded-b-sm overflow-y-scroll border border-light-slate border-t-0 py-14"
        >
          {isLoading ? (
            !data ? (
              <div className="h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full max-w-[760px] p-6 mx-auto rounded-sm"></div>
            ) : (
              <div className="h-[200px] flex items-center justify-center gap-4 max-w-[760px] mx-auto bg-white p-6">
                <Spinner className="w-6 h-6" />
              </div>
            )
          ) : (
            <>
              <div className="flex flex-col gap-4 max-w-[760px] mx-auto bg-white p-6">
                <Card className={
                    [
                      'Scheduled',
                      'None',
                      'Cannot Complete',
                      'Enroute',
                    ].includes(data?.appointment.status)
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-green-500 bg-green-50'
                  }>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">Patient check-in</h3>
                    <div className="text-sm">
                      {[
                        'Scheduled',
                        'None',
                        'Cannot Complete',
                        'Enroute',
                      ].includes(data?.appointment.status) ? (
                        <div>
                          <p>
                            The patient has not yet been checked in. To proceed
                            with the Visit Navigator, you must complete this step.
                          </p>
                          <p className="mt-4">
                            Click the Check-In button below only if:
                          </p>
                          <ul className="list-disc list-inside">
                            <li>You are currently with the patient.</li>
                            <li>
                              The patient has agreed to proceed with the visit.
                            </li>
                          </ul>
                        </div>
                      ) : (
                        'Successfully checked in'
                      )}
                    </div>
                  </CardContent>
                </Card>
                {['Scheduled', 'None', 'Cannot Complete', 'Enroute'].includes(
                  data?.appointment.status
                ) && (
                  <>
                    <p className="text-neutral-primary">
                      This action will check the patient into the Service
                      Appointment and if you are a provider with an associated
                      Athena encounter this action will also Check-in to the
                      Athena Encounter.
                    </p>

                    <VisitAction
                      open={actionDialogOpen}
                      onOpenChange={setActionDialogOpen}
                      action="checked-in"
                      appointmentId={data?.appointment.appointmentId}
                      onUpdated={() => {
                        setActionDialogOpen(false)
                        refresh()
                        setLastAction('checked-in')
                      }}
                      isDoable
                      triggerLoading={isLoading}
                      actionLabel={'Check-in patient'}
                      actionConfirmationText={
                        featureFlags?.ENABLE_ATHENA_CHECKIN
                          ? 'Once you have marked this appointment as Checked-in. You can’t undo this action.'
                          : 'You will be marking this appointment as Checked-in. You can’t undo this action.'
                      }
                    />
                  </>
                )}
              </div>
            </>
          )}
        </TabsContent>
        <TabsContent
          style={{
            // height: cignaConfirmationOpen
            //   ? 'calc(100vh - 260px - 169px)'
            //   : 'calc(100vh - 260px)',
            height: `calc(100vh - 133px - var(--patient-banner-height) - ${
              cignaBannerHeight || 0
            }px)`,
          }}
          className="overflow-y-scroll relative border border-light-slate border-t-0 scroll-smooth"
          value="documentation"
        >
          {visitDocumentation}
        </TabsContent>
      </Tabs>
    </div>
  )
}

const LoaderMessage = [
  'Gathering visit navigator steps',
  'Generating visit navigator',
  'Loading your visit navigator, please wait',
]

const Loader = () => {
  const [message, setMessage] = useState(LoaderMessage[0])

  useEffect(() => {
    // cycle through the messages every 10 seconds and stop on last message
    let index = 1
    const interval = setInterval(() => {
      setMessage(LoaderMessage[index])
      index++
      if (index >= LoaderMessage.length) {
        clearInterval(interval)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="p-6 absolute inset-0 flex items-center justify-center mx-auto top-[44px]">
      <div className="bg-white p-10 rounded-md flex flex-col items-center w-[340px]">
        <Spinner className="w-10 h-10 fill-neutral-dark mb-6" />
        <p className="text-neutral-primary text-center mb-2">{message}</p>
      </div>
    </div>
  )
}

const Success = () => {
  return (
    <div className="p-6 absolute inset-0 flex items-center justify-center mx-auto top-[44px]">
      <div className="bg-white p-10 rounded-md flex flex-col items-center w-[340px]">
        <FontAwesomeIcon
          icon={faCheckCircle}
          className="w-10 h-10 text-light-green mb-6"
        />
        <p className="text-neutral-primary font-semibold text-xl mb-2">
          Loading Complete!
        </p>
        <p className="text-neutral-primary text-center text-lg">
          Your visit navigator is ready.
        </p>
      </div>
    </div>
  )
}

export default VisitGuide

