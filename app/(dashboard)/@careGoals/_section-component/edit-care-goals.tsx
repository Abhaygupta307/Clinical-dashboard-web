import { CareGoals } from '@/types/data'
import React, { FC, useEffect, useState } from 'react'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { Checkbox, useToast } from '@monogram/ui'
import { Button, Spinner } from '@monogram/ui'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { DatePicker } from '@/components/ui/date-picker'
import SelectBox from '@/components/ui/select-box'
import { Input } from '@/components/ui/input'

import { cn } from '@/libs/utils'
import {
  careGoalBarrierOptions,
  careGoalPatientAcceptanceOptions,
} from '@/statics/constants'
import { Textarea } from '@/components/ui/text-area'
import { yupResolver } from '@hookform/resolvers/yup'
import { careGoalsForm } from './goals-form-schema'
import { faCircleExclamation } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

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

interface EditCareGoalsProps {
  data?: CareGoals
  careGoals?: CareGoals[]
  actionTrigger?: React.ReactNode
  title: string
  asChild?: boolean
  onUpdated?: (status: string) => void
  onCancel?: () => void
  action?: 'edit' | 'activate' | 'complete' | 'delay'
}
interface CareGoalPayload {
  TargetCompletionDate?: string
  Clinical_Priority__c: number
  Expected_Outcome__c: string
  Barriers__c: string[]
  Patient_Acceptance__c: any
  Status: string
  CompletionDate: string
}

const EditCareGoals: FC<EditCareGoalsProps> = ({
  data,
  actionTrigger,
  title,
  asChild = false,
  onUpdated,
  onCancel,
  careGoals,
  action,
}) => {
  const {
    register,
    setValue,
    handleSubmit,
    control,
    trigger,
    setError,
    reset,
    formState: { errors },
  } = useForm<any>({
    mode: 'onChange',
    reValidateMode: 'onChange',
    resolver: yupResolver(careGoalsForm(data?.id, careGoals)),
  })
  const [isLoading, setIsLoading] = useState(false)
  const [undefinedBarrierOptions, setUndefinedBarrierOptions] = useState<
    { id: string; keyword: string; name: string }[]
  >([])
  const [date, setDate] = useState<Date>()
  const [barriers, setBarriers] = useState<string[]>([])
  const { toast } = useToast()
  useEffect(() => {
    // Set default values for the form fields
    if (data) {
      const { targetCompletionDate, clinicalPriority, expectedOutcome } = data
      const parsedDate = targetCompletionDate
        ? new Date(targetCompletionDate)
        : undefined
      const defaultValues = {
        TargetCompletionDate: parsedDate
          ? format(parsedDate, 'yyyy-MM-dd')
          : null,
        Clinical_Priority__c: data.clinicalPriority || '',
        Expected_Outcome__c: data.expectedOutcome || '',
        Barriers__c: data?.barriers || '',
        Patient_Acceptance__c:
          careGoalPatientAcceptanceOptions.filter(
            (option) => option.id === data.patientAcceptance
          ) || [],
      }
      reset(defaultValues)

      setDate(parsedDate)

      setValue(
        'TargetCompletionDate',
        parsedDate ? format(parsedDate, 'yyyy-MM-dd') : null
      )

      setValue('Clinical_Priority__c', clinicalPriority || undefined)

      setValue('Expected_Outcome__c', expectedOutcome)

      // Set barriers as an array of strings
      const barriersArray =
        data?.barriers?.split(';').map((item) => item.trim()) || []
      setBarriers(barriersArray || [])
      setUndefinedBarrierOptions(
        barriersArray
          .filter(
            (item) =>
              !careGoalBarrierOptions.find((option) => option.id === item)
          )
          .map((item) => ({
            id: item,
            keyword: item.split('-')[0],
            name: item.split('-')[1]?.trim(),
          }))
      )
      // Set patient acceptance
      setValue(
        'Patient_Acceptance__c',
        careGoalPatientAcceptanceOptions.filter(
          (option) => option.id === data.patientAcceptance
        ) || []
      )
    }
  }, [data, control])

  const handleCheckboxChange = (optionId: string, checked: boolean) => {
    if (checked) {
      setBarriers((prev) => [...prev, optionId])
    } else {
      setBarriers((prev) => prev?.filter((item) => item !== optionId))
    }
  }

  useEffect(() => {
    setValue('Barriers__c', barriers.join(';'))
    trigger('Barriers__c')
  }, [barriers, setValue])

  const onSubmit: SubmitHandler<CareGoalPayload> = async (formData) => {
    setIsLoading(true)

    const payload: { [name: string]: any } = {
      ...formData,
      TargetCompletionDate: formData.TargetCompletionDate,
      Clinical_Priority__c: Number(formData.Clinical_Priority__c),
      Expected_Outcome__c: formData.Expected_Outcome__c,
      Patient_Acceptance__c: formData.Patient_Acceptance__c?.[0]?.id,
    }
    if (action === 'activate') {
      payload.Status = 'Active'
    } else if (action === 'complete') {
      payload.Status = 'Closed'
      payload.CompletionDate = format(new Date(), 'yyyy-MM-dd')
    } else if (action === 'delay') {
      payload.Status = 'Delayed'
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
      {actionTrigger && (
        <DrawerTrigger asChild={asChild}>{actionTrigger}</DrawerTrigger>
      )}
      <DrawerContent className="max-h-full overflow-hidden">
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <form
          className="flex flex-col overflow-y-auto p-4 pt-8"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex flex-col mb-[70px]">
            <div className="flex gap-4 items-start">
              <div className="w-1/2">
                <Controller
                  name="TargetCompletionDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      label="Target completion date"
                      placeholder="Select date"
                      onDateSelected={(date) => {
                        if (date) {
                          field.onChange(format(date, 'yyyy-MM-dd'))
                        }
                        setDate(date)
                      }}
                      selected={date}
                      errorMessage={
                        errors.TargetCompletionDate?.message as string
                      }
                    />
                  )}
                />
              </div>
              <div className="flex w-1/2 gap-4 items-center">
                <Input
                  label="Priority"
                  placeholder="Type here"
                  {...register('Clinical_Priority__c')}
                  errorMessage={errors.Clinical_Priority__c?.message as string}
                  variant={errors.Clinical_Priority__c ? 'error' : 'default'}
                />
              </div>
            </div>
            <div className="flex gap-4 items-center">
              <Textarea
                label="Expected outcome (Optional)"
                placeholder="Type here"
                rows={3}
                {...register('Expected_Outcome__c')}
                errorMessage={errors.Expected_Outcome__c?.message as string}
                variant={errors.Expected_Outcome__c ? 'error' : 'default'}
              />
            </div>
            <div className="border border-secondary border-solid mb-6"></div>
            <div className="font-semibold text-base text-neutral-dark mb-6">
              Progress details
            </div>

            <div className="mb-6 w-full">
              <Controller
                name="Patient_Acceptance__c"
                control={control}
                render={({ field }) => (
                  <SelectBox
                    label="Patient acceptance"
                    placeholder="Select patient acceptance"
                    options={careGoalPatientAcceptanceOptions}
                    selected={field.value}
                    errorMessage={
                      errors.Patient_Acceptance__c?.message as string
                    }
                    {...field}
                  />
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-heading-md text-neutral-dark font-medium ">
                Available Barriers
              </h3>
              <input
                type="text"
                className="w-0 h-0 opacity-0"
                {...register('Barriers__c')}
              />
              {errors.Barriers__c?.message && (
                <span className=" text-md text-critical-text flex gap-2 p-1 items-center visible">
                  <FontAwesomeIcon
                    icon={faCircleExclamation}
                    className="w-[14px] h-[14px]"
                  />
                  This checkbox field is required. Select at least one option to
                  continue.
                </span>
              )}
              <div className="flex flex-col gap-3">
                {[...careGoalBarrierOptions, ...undefinedBarrierOptions].map(
                  (option, idx) => (
                    <label
                      key={idx}
                      htmlFor={option.id}
                      className="w-full cursor-pointer"
                    >
                      <div className="flex items-start hover:bg-opacity-60 transition-all duration-300 hover:border-slate border border-solid rounded-md p-3 bg-site-neutral border-secondary">
                        <Checkbox
                          id={option.id}
                          className="mt-[2px]"
                          checked={barriers.includes(option.id)}
                          onCheckedChange={(checked) =>
                            handleCheckboxChange(option.id, checked as boolean)
                          }
                        />
                        <div className="ml-2 flex flex-col gap-1">
                          <span className="font-medium text-neutral-secondary">
                            {option.keyword}
                          </span>

                          <span className="text-sm text-neutral-secondary">
                            {option.name}
                          </span>
                        </div>
                      </div>
                    </label>
                  )
                )}
              </div>
            </div>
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
                {action === 'edit'
                  ? 'Save'
                  : action === 'activate'
                  ? 'Activate Care Goal'
                  : action === 'complete'
                  ? 'Complete Care Goal'
                  : action === 'delay'
                  ? 'Delay Care Goal'
                  : ''}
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

export default EditCareGoals
