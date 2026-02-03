'use client'
import ScrollableNavigation from '@/components/scrollable-navigation'
import useFetch from '@/hooks/useFetch'
import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { helpTextSteps, stepRequirementCategory } from '@/statics/constants'
import { faCircleCheck } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  CardBanner,
  Chip,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from '@/components/ui/tabs'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { useContext, useEffect, useMemo, useState } from 'react'
import NotFound from '../../not-found'
import { AssessmentSection } from './_section-component/assessment-section'
import { BasicVisitSection } from './_section-component/basic-visit-section'
import { CareGoals } from './_section-component/care-goals'
import { ImportSection } from './_section-component/import-section'
import { ReviewLabs } from './_section-component/review-labs'
import { ScheduleVisitSection } from './_section-component/schedule-visit-section'
import { Medication } from './_section-component/medication'
import { ClinicalNotes } from './_section-component/clinical-note'
import { useSignalR } from '@/hooks/useSignalR'
import { SubmitCarePlan } from './_section-component/submit-careplan'
const VisitGuidePage = dynamic(() => import('@/components/visit-guide'), {
  ssr: false,
})
const VisitAction = dynamic(
  () =>
    import('./_section-component/visit-action').then((mod) => mod.VisitAction),
  { ssr: false }
)
const VisitGuide = () => {
  const searchParams = useSearchParams()
  const [currentStep, setCurrentStep] = useState<string>()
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
  const { data, error, refresh, isLoading } = useFetch<{
    workPlanId: string
    isCompleted: boolean
    checklist: { id: string; name: string; slug: string; status: string }[]
    appointment: any
  }>(`/api/workplan/checklist?visitId=${searchParams.get('sfvisit')}`)
  const [checklistStatus, setChecklistStatus] = useState<{
    [name: string]: string
  }>({})

  const handleIncomingMessage = (message: any) => {
    const { id, status } = message
    const task = data?.checklist.find((item) => item.id === id)
    if (task) {
      handleUpdateTask(task.slug, status)
    }
    toast({
      description: 'Message: task ' + task?.name + ' updated to ' + status,
      variant: 'success',
      className: 'flex justify-start items-start p-4 space-x-2',
      duration: 3000,
    })
  }

  const { start, connection } = useSignalR({
    onMessage: handleIncomingMessage,
  })

  useEffect(() => {
    if (data && data.checklist) {
      const filteredChecklist = data.checklist.filter(
        (item) => item.slug !== 'schedule-follow-up'
      )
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
        ].includes(data?.appointment.status)
      ) {
        setCurrentStep('documentation')
      } else {
        setCurrentStep('check-in')
      }
    }

    if (data && data.appointment) {
      if (
        ![
          'Scheduled',
          'None',
          'Cannot Complete',
          'Canceled',
          'Enroute',
        ].includes(data?.appointment.status)
      ) {
        setCurrentStep('documentation')
      } else {
        setCurrentStep('check-in')
      }
    }
  }, [data])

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
    if (list.length > 0 && connection?.state === 'Disconnected') {
      start()
    }
  }, [list, connection])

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

  const visitDocumentation = useMemo(() => {
    return (
      <div className="max-w-[1440px] w-[80%] flex gap-4 mx-auto items-start">
        <ScrollableNavigation
          isLoading={isLoading}
          data={{
            ...data,
            checklist: list,
          }}
          error={error}
          checklistStatus={checklistStatus}
          refresh={refresh}
        />
        <div className="flex-1 w-[634px] flex flex-col mb-10 max-h-full mt-2">
          {isLoading ? (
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
                if (task.slug.includes('prioritize-care-goals')) {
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
                  ['review-results-and-vitals', 'reviewadd-labs'].some(
                    (slug) => task.slug?.includes(slug)
                  )
                ) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ReviewLabs
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }
                if (task.slug.includes('complete-clinical-note')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ClinicalNotes
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }
                if (task.slug?.includes('scheduled')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <ScheduleVisitSection
                        task={task}
                        statusOrigin={data!.checklist[index].status}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }
                if (task.slug?.includes('submit-care-plan')) {
                  return (
                    <section key={index} id={task.slug} className="pt-4">
                      <SubmitCarePlan
                        task={task}
                        onUpdate={(status) =>
                          handleUpdateTask(task.slug, status)
                        }
                        isWorkplanCompleted={data?.isCompleted}
                      />
                    </section>
                  )
                }
                return (
                  <section key={index} id={task.slug} className="pt-4">
                    <BasicVisitSection
                      task={task}
                      helpTextSteps={
                        helpTextSteps(data?.appointment.type)[
                          task.slug as keyof typeof helpTextSteps
                        ]
                      }
                      requirementCategory={stepRequirementCategory[task.slug]}
                      isWorkplanCompleted={data?.isCompleted}
                      statusOrigin={data!.checklist[index].status}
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
  }, [data, checklistStatus, list])

  if (error) {
    const { code, message } = error.error
    if (code == 404) {
      return (
        <div className="max-w-[574px] mt-8 mx-auto flex flex-col gap-4">
          <VisitGuidePage />
        </div>
      )
    }
    return <NotFound />
  }

  return (
    <Tabs
      className="w-full rounded-sm max-h-max overflow-hidden"
      value={currentStep}
      onValueChange={setCurrentStep}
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
          {['Scheduled', 'None', 'Cannot Complete'].includes(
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
        className="h-[calc(100vh-220px)] rounded-b-sm overflow-y-scroll border border-light-slate border-t-0"
      >
        {isLoading && !data ? (
          <div className="h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full max-w-[760px] p-6 mt-14 mx-auto rounded-sm"></div>
        ) : (
          <div className="flex flex-col gap-4 max-w-[760px] mx-auto bg-white p-6 mt-14">
            <CardBanner
              dismissable={false}
              title="Patient check-in"
              variant={
                ['Scheduled', 'None', 'Cannot Complete'].includes(
                  data?.appointment.status
                )
                  ? 'warning'
                  : 'success'
              }
              description={
                ['Scheduled', 'None', 'Cannot Complete'].includes(
                  data?.appointment.status
                )
                  ? 'Patient check-in is pending. This step is required to complete the visit navigator.'
                  : 'Successfully checked in'
              }
            />
            {['Scheduled', 'None', 'Cannot Complete'].includes(
              data?.appointment.status
            ) && (
              <VisitAction
                action="checked-in"
                appointmentId={data?.appointment.appointmentId}
                onUpdated={() => {
                  refresh()
                }}
                isDoable
                actionLabel="Check-in patient"
                actionConfirmationText="You will be marking this appointment as Checked-in. You can’t undo this action."
              />
            )}
          </div>
        )}
      </TabsContent>
      <TabsContent
        className="h-[calc(100vh-220px)] overflow-y-scroll border border-light-slate border-t-0 scroll-smooth"
        value="documentation"
      >
        {visitDocumentation}
      </TabsContent>
    </Tabs>
  )
}

export default VisitGuide
