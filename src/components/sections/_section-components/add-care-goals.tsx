import { CareGoals } from '@/types/data'
// @monogram/ui import removed
import dynamic from 'next/dynamic'
import React, { FC, useEffect } from 'react'
import { Controller, SubmitHandler } from 'react-hook-form'

import { useAddCareGoals } from '@/hooks/useAddCareGoals'
import { cn } from '@/libs/utils'

const DrawerTrigger = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerTrigger),
  { ssr: false }
)
const DrawerContent = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerContent),
  { ssr: false }
)
const DrawerHeader = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerHeader),
  { ssr: false }
)
const DrawerTitle = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerTitle),
  { ssr: false }
)

interface AddCareGoalsProps {
  careGoals?: CareGoals[]
  actionTrigger?: React.ReactNode
  title: string
  asChild?: boolean
  onAdded?: (id: string) => void
  onCancel?: () => void
  open?: boolean
}
interface CareGoalPayload {
  GoalDefinitionId?: string
  Patient__c?: string
  ParentRecordId?: string
}

const AddCareGoals: FC<AddCareGoalsProps> = ({
  actionTrigger,
  title,
  asChild = false,
  onAdded,
  onCancel,
  careGoals,
  open,
}) => {
  const { careGoalPicklist, patientId, careGoalForm, submitCareGoal } =
    useAddCareGoals({
      careGoals: careGoals || [],
    })
  const { toast } = useToast()

  const onSubmit: SubmitHandler<CareGoalPayload> = async (formData) => {
    const goal = careGoalPicklist.data?.find(
      (goal) => goal.id === formData.GoalDefinitionId
    )
    const payload: { [name: string]: any } = {
      GoalDefinitionId: goal?.id,
    }
    try {
      await submitCareGoal.mutateAsync({
        data: payload,
        onSuccess: (id: string) => {
          toast({
            description: 'Care goal added successfully',
            variant: 'success',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })
          if (onAdded) {
            setTimeout(() => {
              onAdded(id)
              careGoalForm.reset()
            }, 1500)
          }
        },
        onError: (message) => {
          toast({
            description: message,
            variant: 'destructive',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })
        },
      })
    } catch (error) {
      toast({
        description: 'Failed to add care goal',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  useEffect(() => {
    if (!open) {
      careGoalForm.reset()
    }
  }, [open])

  return (
    <>
      {actionTrigger && (
        <DrawerTrigger asChild={asChild}>{actionTrigger}</DrawerTrigger>
      )}
      <DrawerContent className="max-h-full overflow-hidden">
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <form
          className="flex flex-col overflow-y-auto p-4"
          onSubmit={careGoalForm.handleSubmit(onSubmit)}
        >
          <div className="flex flex-col w-full">
            <div className="flex gap-4 items-start w-full">
              <input
                {...careGoalForm.register('Patient__c')}
                defaultValue={patientId || ''}
                type="hidden"
              />
              <input
                {...careGoalForm.register('ParentRecordId')}
                defaultValue={'a'}
                type="hidden"
              />
              <Controller
                name="GoalDefinitionId"
                control={careGoalForm.control}
                render={({ field }) => (
                  <div className="flex flex-col gap-2 w-full">
                    <label className="font-semibold text-neutral-dark">
                      Select a care goal
                    </label>
                    <div className="flex flex-col gap-2 w-full border border-border rounded-sm p-2 overflow-auto max-h-[300px]">
                      {careGoalPicklist.data?.map((goal) => (
                        <button
                          key={goal.id}
                          type="button"
                          className={cn([
                            'text-left flex disabled:text-meduim-warm-grey disabled:hover:bg-white disabled:pointer-events-none text-neutral-dark justify-between w-full p-[6px] hover:bg-surface-hover rounded-md',
                            field.value == goal.id
                              ? 'bg-surface-hover'
                              : 'bg-white',
                          ])}
                          disabled={
                            !!careGoals?.find(
                              (g) =>
                                g.goalDefinitionId === goal.id &&
                                g.status !== 'Closed'
                            ) && goal.name !== 'Other Care Goal'
                          }
                          onClick={() => {
                            field.onChange(goal.id)
                          }}
                        >
                          {goal.name}
                          {!!careGoals?.find(
                            (g) =>
                              g.goalDefinitionId === goal.id &&
                              g.status !== 'Closed'
                          ) &&
                            goal.name !== 'Other Care Goal' && (
                              <Chip variant="info">Selected</Chip>
                            )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              />
            </div>
          </div>
          <div className="flex gap-2 items-center mt-6 fixed bottom-0 left-0 w-full p-4 bg-white border-t border-border-secondary shadow-md">
            <Button
              type="submit"
              variant="primary"
              className="relative"
              disabled={submitCareGoal.isPending}
            >
              {submitCareGoal.isPending && (
                <Spinner className="w-4 h-4 absolute" />
              )}
              <span
                className={cn([
                  submitCareGoal.isPending ? 'opacity-0' : 'opacity-100',
                ])}
              >
                Add goal
              </span>
            </Button>
            <Button
              type={'button'}
              variant="outline"
              className="relative"
              onClick={onCancel}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DrawerContent>
    </>
  )
}

export default AddCareGoals

