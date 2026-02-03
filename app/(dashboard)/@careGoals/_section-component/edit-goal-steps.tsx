import { GoalsSteps } from '@/types/data'
import React, { FC, useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { Button, Spinner, useToast } from '@monogram/ui'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { DatePicker } from '@/components/ui/date-picker'
import SelectBox from '@/components/ui/select-box'
import { cn } from '@/libs/utils'
import { goalStepStatusOptions } from '@/statics/constants'
import { yupResolver } from '@hookform/resolvers/yup'
import { goalStepsForm } from './goal-step-form-schema'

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

interface EditCareGoalsProps {
  data?: GoalsSteps
  actionTrigger?: React.ReactNode
  title?: string
  asChild?: boolean
  onUpdated?: (status: string) => void
  onCancel?: () => void
}

interface CareGoalPayload {
  Start_Date__c?: string
  Completion_Date__c?: string
  Status__c: any
  Progress_Notes__c: string
}

const EditGoalSteps: FC<EditCareGoalsProps> = ({
  data,
  onUpdated,
  onCancel,
  title = 'Edit Goal Steps',
}) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    trigger,
    formState: { errors },
  } = useForm<any>({
    mode: 'onChange',
    reValidateMode: 'onChange',
    resolver: yupResolver(goalStepsForm()),
  })
  const [isLoading, setIsLoading] = useState(false)
  const [startDate, setStartDate] = useState<Date>()

  const [completionDate, setCompletionDate] = useState<Date>()
  const { toast } = useToast()

  useEffect(() => {
    if (data) {
      const parsedStartDate = data.startDate
        ? new Date(data.startDate)
        : undefined
      const parsedCompletionDate = data.completedDate
        ? new Date(data.completedDate)
        : undefined

      const selectedStatusOption =
        goalStepStatusOptions.find((option) => option.id === data.status) ||
        goalStepStatusOptions[0]

      setValue('Status__c', [selectedStatusOption])

      reset({
        Start_Date__c: parsedStartDate
          ? format(parsedStartDate, 'yyyy-MM-dd')
          : '',
        Completion_Date__c: parsedCompletionDate
          ? format(parsedCompletionDate, 'yyyy-MM-dd')
          : '',

        Status__c: [selectedStatusOption],
      })

      setStartDate(parsedStartDate)
      setCompletionDate(parsedCompletionDate)
    }
  }, [data, reset, setValue])
  const prevStatusRef = useRef<string>(data?.Status__c || '')
  const handleStartDateChange = (date: Date | undefined) => {
    if (date) {
      const formatted = format(date, 'yyyy-MM-dd')
      setStartDate(date)
      setValue('Start_Date__c', formatted)
      const currentStatus = getValues('Status__c')?.[0]?.name
      if (currentStatus !== 'Completed') {
        setValue('Status__c', [{ id: 'Open', name: 'Open' }])
        prevStatusRef.current = 'Open'
      }
    } else {
      setStartDate(undefined)
      setValue('Start_Date__c', '')
    }

    setTimeout(() => {
      trigger(['Completion_Date__c'])
    }, 0)
  }

  const handleStatusChange = (selectedStatus: any) => {
    const newStatus = selectedStatus[0]?.name
    const hasStartDate = !!getValues('Start_Date__c')
    const hasCompletionDate = !!getValues('Completion_Date__c')
    if (newStatus === 'Completed' && !hasCompletionDate) {
      const previousStatus =
        goalStepStatusOptions.find(
          (option) => option.name === prevStatusRef.current
        ) || goalStepStatusOptions[0]
      setValue('Status__c', [previousStatus])
      return
    }

    setValue('Status__c', selectedStatus)
    prevStatusRef.current = newStatus

    if (newStatus === 'Open' && !hasStartDate) {
      const today = format(new Date(), 'yyyy-MM-dd')
      setValue('Start_Date__c', today)
      setStartDate(new Date())
    }

    if (newStatus === 'None') {
      setValue('Start_Date__c', '')
      setValue('Completion_Date__c', '')
      setStartDate(undefined)
      setCompletionDate(undefined)
    }

    if (newStatus === 'Open' && hasCompletionDate) {
      setValue('Completion_Date__c', '')
      setCompletionDate(undefined)
    }

    setTimeout(() => {
      trigger(['Completion_Date__c'])
    }, 0)
  }

  const handleCompletionDateChange = (date: Date | undefined) => {
    if (date) {
      const formatted = format(date, 'yyyy-MM-dd')
      setCompletionDate(date)
      setValue('Completion_Date__c', formatted)

      setValue('Status__c', [{ id: 'Completed', name: 'Completed' }])
      prevStatusRef.current = 'Completed'
    } else {
      setCompletionDate(undefined)
      setValue('Completion_Date__c', '')

      const currentStatus = getValues('Status__c')?.[0]?.name
      if (currentStatus === 'Completed') {
        setValue('Status__c', [{ id: 'Open', name: 'Open' }])
        prevStatusRef.current = 'Open'
      }
    }

    setTimeout(() => {
      trigger(['Completion_Date__c'])
    }, 0)
  }

  const onSubmit: SubmitHandler<CareGoalPayload> = async (formData) => {
    setIsLoading(true)

    const payload: { [name: string]: any } = {
      Start_Date__c: formData.Start_Date__c,
      Completion_Date__c: formData.Completion_Date__c,

      Status__c: formData.Status__c?.[0]?.id,
    }

    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined || payload[key] === '') {
        delete payload[key]
      }
    })

    try {
      const res = await fetch(`/api/edit-goal-steps/${data?.id}`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) {
        throw new Error('Failed to update goal steps')
      }

      const json = await res.json()
      if (json.success) {
        toast({
          description: 'Goal steps updated successfully',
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
        const message = json[0]?.message || 'Failed to update goal steps'
        throw new Error(message)
      }
    } catch (error) {
      toast({
        description: 'Failed to update goal steps',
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
      <DrawerContent className="max-h-full overflow-hidden ">
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <form
          className="flex flex-col overflow-y-auto p-4 pt-8"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex flex-col mb-[70px]">
            <div className="flex gap-4 items-start min-h-[90px]">
              <div className="w-1/2">
                <Controller
                  name="Start_Date__c"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      label="Start date"
                      placeholder="Select date"
                      onDateSelected={(date) => {
                        field.onChange(date ? format(date, 'yyyy-MM-dd') : '')
                        handleStartDateChange(date)
                      }}
                      selected={startDate}
                      errorMessage={errors.Start_Date__c?.message as string}
                    />
                  )}
                />
              </div>
              <div className="w-1/2">
                <Controller
                  name="Completion_Date__c"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      label="Completion date"
                      placeholder="Select date"
                      onDateSelected={(date) => {
                        field.onChange(date ? format(date, 'yyyy-MM-dd') : '')
                        handleCompletionDateChange(date)
                      }}
                      selected={completionDate}
                      errorMessage={
                        errors.Completion_Date__c?.message as string
                      }
                    />
                  )}
                />
              </div>
            </div>
            <div className="flex gap-4 items-center ">
              <Controller
                name="Status__c"
                control={control}
                render={({ field }) => (
                  <SelectBox
                    label="Status"
                    placeholder="Select status"
                    options={goalStepStatusOptions}
                    selected={field.value}
                    onChange={(value) => {
                      field.onChange(value)
                      handleStatusChange(value)
                    }}
                  />
                )}
              />
            </div>
            <div className="flex gap-4 items-center mt-6"></div>
          </div>
          <div className="flex gap-2 items-center mt-6 fixed bottom-0 left-0 w-full p-4 bg-white border-t border-border-secondary shadow-md">
            <Button
              type="submit"
              variant="primary"
              className="relative"
              disabled={isLoading}
            >
              {isLoading && <Spinner className="w-4 h-4 absolute" />}
              <span className={cn([isLoading ? 'opacity-0' : 'opacity-100'])}>
                Submit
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

export default EditGoalSteps
