import { CareGoals, GoalsSteps } from '@/types/data'
import {
  GeneralDataTable,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Button,
  Spinner,
  useToast,
} from '@monogram/ui'
import React, { useEffect, useContext, useState } from 'react'
import { PatientContext } from '@/providers/patient-provider'
import { useStepsColumn } from './steps-table-column'
import EditGoalSteps from './edit-goal-steps'
import dynamic from 'next/dynamic'
import { cn, generateProgressNote, parseProgressTowardGoal } from '@/libs/utils'
import { Textarea } from '@/components/ui/text-area'
import { SubmitHandler, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { progressNoteForm } from './goal-step-form-schema'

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

interface GoalDetailProps {
  data?: CareGoals
  refresh?: (params: { patientId: string }) => void
  onUpdated?: (status: string) => void
  onCancel?: () => void
}
interface CareGoalPayload {
  Progress_toward_goal__c: string
}
const tabs = ['Steps of goal', 'Progress details']

const GoalDetail: React.FC<GoalDetailProps> = ({
  data,
  refresh,
  onUpdated,
}) => {
  const [selectedTab, setSelectedTab] = React.useState<string>('Steps of goal')
  const [editGoalOpen, setEditGoalOpen] = React.useState(false)
  const [selectedStep, setSelectedStep] = React.useState<GoalsSteps>()
  const { sfPatientId, profile } = useContext(PatientContext)
  const [noteDialogOpen, setNoteDialogOpen] = React.useState(false)
  const [isLoading, setIsLoading] = useState(false)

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
  const handleEditClick = (rowData: any) => {
    setSelectedStep(rowData)
    setEditGoalOpen(true)
  }

  const stepsColumn = useStepsColumn(handleEditClick)

  useEffect(() => {
    setSelectedTab('Steps of goal')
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
        <TabsContent
          value="Steps of goal"
          className="p-4 min-h-[267px] max-h-[500px] overflow-y-auto"
        >
          <GeneralDataTable
            columns={stepsColumn}
            isLoadingData={false}
            loadingType="skeleton"
            data={data?.stepsForCompletion || []}
            defaultSort={[{ id: 'completedDate', desc: false }]}
            stickyRightColumn={1}
            stickyRightSpaces={[1, 12]}
          />
        </TabsContent>
        <TabsContent
          value="Progress details"
          className="p-4 min-h-[267px] max-h-[500px] overflow-y-auto"
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-heading-md text-neutral-dark font-semibold">
                Patient acceptance
              </h3>
              <span className="text-neutral-secondary text-base">
                {data?.patientAcceptance ? data?.patientAcceptance : 'Not set'}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-heading-md text-neutral-dark font-semibold">
                Barriers
              </h3>
              <span className="text-neutral-secondary text-base">
                {data?.barriers ? (
                  <ul className="list-disc pl-4 list-inside">
                    {data?.barriers
                      .split(';')
                      .map((barrier, idx) => <li key={idx}>{barrier}</li>)}
                  </ul>
                ) : (
                  'Not set'
                )}
              </span>
            </div>
            <div>
              <div className="flex items-center mb-2 gap-4">
                <h3 className="text-heading-md text-neutral-dark font-semibold">
                  Progress towards goal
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
                    <p className="text-neutral-secondary text-base">Not set</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <Drawer
        direction="right"
        open={editGoalOpen}
        onOpenChange={setEditGoalOpen}
      >
        {selectedStep && (
          <EditGoalSteps
            data={selectedStep}
            onUpdated={() => {
              setEditGoalOpen(false)
              refresh?.({ patientId: sfPatientId })
            }}
            onCancel={() => setEditGoalOpen(false)}
            asChild
          />
        )}
      </Drawer>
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
