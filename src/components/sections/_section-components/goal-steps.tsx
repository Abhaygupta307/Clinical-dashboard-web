import { Textarea } from '@/components/ui/text-area'
import { useUrls } from '@/hooks/useUrls'
import {
  cn,
  generateProgressNote,
  getDaysAgo,
  parseProgressTowardGoal,
} from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { RootState } from '@/redux/store'
import { CareGoals } from '@/types/data'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import { yupResolver } from '@hookform/resolvers/yup'
import {
  Button,
  ButtonLink,
  GeneralDataTable,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from '@monogram/ui'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import React, { useContext, useEffect, useMemo, useState } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { progressNoteForm } from './goal-step-form-schema'
import { useStepsColumn } from './steps-table-column'
const Drawer = dynamic(() => import('@monogram/ui').then((mod) => mod.Drawer), {
  ssr: false,
})
const Dialog = dynamic(() => import('@monogram/ui').then((mod) => mod.Dialog), {
  ssr: false,
})
const DialogClose = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DialogClose),
  {
    ssr: false,
  }
)
const DialogContent = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DialogContent),
  {
    ssr: false,
  }
)
const DialogFooter = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DialogFooter),
  {
    ssr: false,
  }
)
const DialogHeader = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DialogHeader),
  {
    ssr: false,
  }
)
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
interface GoalDetailProps {
  data?: CareGoals
  refresh?: (params: { patientId: string }) => void
  onUpdated?: (status: string) => void
  onCancel?: () => void
}
interface CareGoalPayload {
  Progress_toward_goal__c: string
}
const tabs = ['Progress Toward Goal', 'Goal Information']

const GoalDetail: React.FC<GoalDetailProps> = ({
  data,
  refresh,
  onUpdated,
}) => {
  const { sfUrl } = useUrls()
  const [selectedTab, setSelectedTab] = React.useState<string>(
    'Progress Toward Goal'
  )
  const { profile } = useContext(PatientContext)
  const [noteDialogOpen, setNoteDialogOpen] = React.useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { toast } = useToast()
  const {
    register,
    setValue,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<any>({
    mode: 'onChange',
    reValidateMode: 'onChange',
    resolver: yupResolver(progressNoteForm()),
  })

  const handleStatusChange = async (
    stepId: string,
    newStatus: string | null,
    updatedStepData: any
  ) => {
    setIsLoading(true)

    const today = new Date().toISOString().split('T')[0]
    let payload: { [name: string]: any } = {}

    if (newStatus === null) {
      payload = {
        Status__c: null,
        Completion_Date__c: null,
      }
    } else if (newStatus === 'In Progress') {
      payload = {
        Status__c: 'Open',
        Start_Date__c: today,
      }
    } else if (newStatus === 'Completed') {
      payload = {
        Status__c: 'Completed',
        Completion_Date__c: today,
      }

      if (!updatedStepData.startDate) {
        payload.Start_Date__c = today
      }
    }

    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined || payload[key] === '') {
        delete payload[key]
      }
    })

    try {
      const res = await fetch(`/api/edit-goal-steps/${stepId}`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) {
        throw new Error('Failed to update goal step')
      }

      const json = await res.json()

      if (json.success) {
        toast({
          description: 'Goal step updated successfully',
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })

        if (refresh && sfPatientId) {
          setTimeout(() => {
            refresh({ patientId: sfPatientId })
          }, 1500)
        }
      } else {
        const message = json[0]?.message || 'Failed to update goal step'
        throw new Error(message)
      }
    } catch (error) {
      toast({
        description: 'Failed to update goal step',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } finally {
      setTimeout(() => {
        setIsLoading(false)
      }, 1000)
    }
  }

  const stepsColumn = useStepsColumn({
    onStatusChange: handleStatusChange,
  })

  useEffect(() => {
    setSelectedTab('Progress Toward Goal')
  }, [data])

  const progressEntries = data?.progressTowardGoal
    ? parseProgressTowardGoal(data.progressTowardGoal)
    : []
  const OpenNotes = () => {
    setNoteDialogOpen(true)
    setTimeout(() => {
      const formatted = generateProgressNote('', profile?.name)
      setValue('Progress_toward_goal__c', formatted)
    }, 0)
  }
  const handleDiscard = () => {
    reset({
      Progress_toward_goal__c: '',
    })
    setNoteDialogOpen(false)
  }
  const onSubmit: SubmitHandler<CareGoalPayload> = async (formData) => {
    setIsLoading(true)
    const existingProgress = data?.progressTowardGoal || ''

    const newProgressNote = formData.Progress_toward_goal__c
    const combinedProgress = existingProgress
      ? `${newProgressNote}\n${existingProgress}`
      : `${newProgressNote}\n`

    const payload: { [name: string]: any } = {
      ...formData,
      Progress_toward_goal__c: combinedProgress,
    }

    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) {
        delete payload[key]
      }
    })
    try {
      const res = await fetch(`/api/edit-care-goal/${data?.id}`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) {
        throw new Error('Failed to update care goal')
      }

      const json = await res.json()

      if (json.success) {
        toast({
          description: 'Care goal updated successfully',
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
        if (onUpdated) {
          setTimeout(() => {
            onUpdated(payload.status)
          }, 1500)
        }
      } else {
        const message = json[0]?.message || 'Failed to update care goal'
        throw new Error(message)
      }
    } catch (error) {
      toast({
        description: 'Failed to update care goal',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } finally {
      setTimeout(() => {
        setIsLoading(false)
      }, 1000)
    }
  }
  const activeGoal = useMemo(() => data?.status === 'Active', [data?.status])
  return (
    <>
      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="rounded-sm border overflow-hidden border-surface-border"
      >
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="text-neutral-secondary"
            >
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>
        {selectedTab === 'Progress Toward Goal' && (
          <TabsContent
            value="Progress Toward Goal"
            className="p-4 min-h-[267px] max-h-[500px] overflow-y-auto"
          >
            <div className="flex flex-col gap-6 mt-2">
              <div>
                <div className="flex items-center mb-2 gap-6 ">
                  <h3 className="text-heading-md text-neutral-dark font-semibold">
                    Progress Towards Notes
                  </h3>
                  <Button
                    type={'button'}
                    variant="tertiary"
                    className="relative text-dark-green"
                    onClick={OpenNotes}
                  >
                    Add note
                  </Button>
                </div>
                <div className="border border-surface-border rounded-sm p-4">
                  <div className="space-y-2">
                    {progressEntries.length > 0 ? (
                      progressEntries.map((entry, index) => (
                        <div
                          key={index}
                          className={`${
                            index < progressEntries.length - 1
                              ? 'border-b pb-2'
                              : ''
                          }`}
                        >
                          <p className="text-neutral-secondary text-base font-normal">
                            {entry}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-neutral-secondary text-base">
                        Not set
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <h3 className="text-heading-md text-neutral-dark font-semibold mt-6 ">
              Steps of Goal
            </h3>
            <div className="mt-2">
              <GeneralDataTable
                columns={stepsColumn}
                isLoadingData={isLoading}
                loadingType="skeleton"
                data={data?.stepsForCompletion || []}
                defaultSort={[{ id: 'completedDate', desc: false }]}
                stickyRightColumn={1}
                stickyRightSpaces={[1, 12]}
              />
            </div>
          </TabsContent>
        )}
        {selectedTab === 'Goal Information' && (
          <TabsContent
            value="Goal Information"
            className="p-4 py-6 min-h-[267px] max-h-[500px] overflow-y-auto flex flex-wrap"
          >
            <div className="flex flex-col w-6/12 mb-6 pr-3">
              <h3 className="text-heading-md text-neutral-dark font-semibold w-full mb-2">
                Created By
              </h3>
              <div className="text-neutral-secondary text-base">
                {`${data?.createdBy ?? ''}, ${
                  data?.createdDate
                    ? format(new Date(data.createdDate), 'MM/dd/yyyy h:mm a')
                    : ''
                }`}
                {getDaysAgo(data?.createdDate) && activeGoal && (
                  <span className="text-neutral-secondary  ml-2">
                    ({getDaysAgo(data?.createdDate)})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col w-6/12 mb-6 pl-3">
              <h3 className="text-heading-md text-neutral-dark font-semibold w-full mb-2">
                Last Modified By
              </h3>
              <div className="text-neutral-secondary text-base">
                {`${data?.lastModifiedbBy ?? ''}, ${
                  data?.lastModifiedDate
                    ? format(
                        new Date(data.lastModifiedDate),
                        'MM/dd/yyyy h:mm a'
                      )
                    : ''
                }`}
                {getDaysAgo(data?.lastModifiedDate) && activeGoal && (
                  <span className="text-neutral-secondary ml-2">
                    ({getDaysAgo(data?.lastModifiedDate)})
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col w-full mb-6 ">
              <h3 className="text-heading-md text-neutral-dark font-semibold w-full mb-2 ">
                Patient Acceptance
              </h3>
              <span className="text-neutral-secondary text-base">
                {data?.patientAcceptance ? data?.patientAcceptance : 'Not set'}
              </span>
            </div>
            <div className="flex flex-col w-full mb-6">
              <h3 className="text-heading-md text-neutral-dark font-semibold w-full mb-2">
                Barriers
              </h3>
              <span className="text-neutral-secondary ">
                {data?.barriers ? (
                  <ul className="list-disc pl-0 list-inside ">
                    {data?.barriers.split(';').map((barrier, idx) => (
                      <li className="text-[14px]" key={idx}>
                        {barrier}
                      </li>
                    ))}
                  </ul>
                ) : (
                  'Not set'
                )}
              </span>
            </div>

            <div className="flex flex-col w-full mb-6 ">
              <h3 className="text-heading-md text-neutral-dark font-semibold w-full mb-2">
                Eligibility Criteria
              </h3>
              <div className="text-neutral-secondary text-[14px] ">
                <span>{data?.eligibilityCriteria ?? 'Not set'}</span>
              </div>
            </div>

            <div className="flex flex-col w-full ">
              <h3 className="text-heading-md text-neutral-dark font-semibold w-full mb-2">
                Assessment
              </h3>
              <div className="text-neutral-secondary text-[14px]">
                {data?.assessmentId && data?.assessmentName && sfPatientId ? (
                  <ButtonLink
                    href={sfUrl.careGoalsAssessment(
                      data.assessmentId,
                      sfPatientId
                    )}
                    target="_blank"
                    variant="link"
                    className="h-auto"
                  >
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="w-[11px] h-[12px] "
                    />
                    <span className="text-[14px]">{data?.assessmentName}</span>
                  </ButtonLink>
                ) : (
                  'N/A'
                )}
              </div>
            </div>
          </TabsContent>
        )}
      </Tabs>

      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent
          onInteractOutside={(e) => e.preventDefault()}
          className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
        >
          <DialogHeader
            title=""
            className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border"
          >
            <span className="text-dark-green font-semibold">
              Add progress note
            </span>
          </DialogHeader>
          <div className="p-4 flex flex-col gap-4">
            <form className="flex flex-col overflow-y-auto">
              <div className="flex flex-col gap-1 w-full">
                <label
                  htmlFor="progressTowardGoal"
                  className="text-neutral-dark"
                >
                  Progress toward goal
                </label>
                <Textarea
                  id="progressTowardGoal"
                  placeholder="Type here"
                  className="h-[151px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark"
                  rows={3}
                  errorMessage={
                    errors.Progress_toward_goal__c?.message as string
                  }
                  variant={errors.Progress_toward_goal__c ? 'error' : 'default'}
                  {...register('Progress_toward_goal__c')}
                />
              </div>
            </form>
          </div>
          <DialogFooter className="flex justify-end items-center gap-[10px] p-4 space-x-0 border-t border-surface-border">
            <DialogClose asChild>
              <Button
                type={'button'}
                variant="outline"
                className="relative"
                onClick={handleDiscard}
              >
                Discard
              </Button>
            </DialogClose>

            <Button
              type="button"
              variant="primary"
              className="relative"
              disabled={isLoading}
              onClick={handleSubmit(onSubmit)}
            >
              {isLoading && <Spinner className="w-4 h-4 absolute" />}
              <span className={cn([isLoading ? 'opacity-0' : 'opacity-100'])}>
                Save changes
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default GoalDetail

