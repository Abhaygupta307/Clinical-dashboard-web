import SelectBox from '@/components/ui/select-box'
import { Textarea } from '@/components/ui/text-area'
import {
  OPTIONS_SOCIAL_DETERMINANT_LEVEL,
  OPTIONS_SOCIAL_DETERMINANT_MEDICAL_NEED,
  OPTIONS_SOCIAL_DETERMINANT_OUTCOME,
  OPTIONS_SOCIAL_DETERMINANT_PRIORITY,
} from '@/statics/constants'
import { yupResolver } from '@hookform/resolvers/yup'
import { Button } from '@/components/ui/button'
import { DrawerClose, Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import React, { FC, useCallback, useEffect, useMemo } from 'react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { addDeterminantSchema } from '../schemas'
import { PicklistOption } from '@/types/data'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { useQueryClient } from '@tanstack/react-query'
import { socialDeterminantQueryKeys } from '@/services/keys'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faInfoCircle } from '@fortawesome/pro-regular-svg-icons'
import * as yup from 'yup'
import { Input } from '@/components/ui/input'
import { DatePicker } from '@/components/ui/date-picker'
import { format, parse } from 'date-fns'
import {
  CreateOrUpdateSocialDeterminantVariables,
  useCreateOrUpdateSocialDeterminantMutation,
} from '@/services/add-or-update-social-determinant-mutation'

interface AddSocialDeterminanlDrawerProps {
  focusTarget?: string
  open?: boolean
  pendingMedicalNeeds?: (string | undefined)[]
  onOpenChange: (open: boolean) => void
  onSuccess?: (_: { action: string; formValues: Record<string, any> }) => void
  determinantTypeOptions: PicklistOption[]
  defaultValues?: Record<string, any>
}

const AddSocialDeterminant: FC<AddSocialDeterminanlDrawerProps> = ({
  focusTarget,
  open,
  pendingMedicalNeeds,
  onOpenChange,
  determinantTypeOptions,
  defaultValues,
  onSuccess,
}) => {
  const queryClient = useQueryClient()
  const patientId = useSelector((state: RootState) => state.patient.id)

  const mutation = useCreateOrUpdateSocialDeterminantMutation()

  const action = defaultValues?.id ? 'UPDATE' : 'CREATE'

  const form = useForm({
    mode: 'onChange',
    reValidateMode: 'onChange',
    values: defaultValues,
    resolver:
      action === 'CREATE'
        ? yupResolver(addDeterminantSchema as yup.AnyObjectSchema)
        : undefined,
  })

  useEffect(() => {
    if (!open) {
      form.reset({})
    }
  }, [open])

  const { toast } = useToast()

  useEffect(() => {
    if (focusTarget && open) {
      setTimeout(() => {
        document.getElementById(focusTarget)?.focus()
        // set cursor to end of input
        const input = document.getElementById(
          focusTarget
        ) as HTMLInputElement | null
        if (input) {
          const length = input.value.length
          input.setSelectionRange(length, length)
        }
      }, 100)
    }
  }, [focusTarget, open])

  const onSubmit: SubmitHandler<any> = async (formData) => {
    try {
      const payload: CreateOrUpdateSocialDeterminantVariables = {
        id: defaultValues?.id,
        careBarrierTypeId: formData.determinantType,
        priority: formData.priority,
        sdohLevel: formData.sdohLevel,
        reason: formData.reason,
        patientId,
        need: formData.need,
        dateOfReferral: formData.dateOfReferral,
        name: formData.gapName,
        pendingStatusReason: formData.pendingStatusReason,
        referralNotes: formData.referralNote,
        referralStatus: formData.referralStatus,
      }

      if (!patientId) {
        throw new Error('No patient')
      }

      const data = await mutation.mutateAsync(payload)

      if (!data.success) {
        throw new Error('Failed to create determinant')
      }

      onOpenChange(false)
      form.reset()

      queryClient.invalidateQueries({
        queryKey: socialDeterminantQueryKeys.list(patientId),
      })

      let description =
        action === 'CREATE'
          ? 'Determinant created successfully'
          : 'Determinant updated successfully'

      let toastDuration = 3000

      if (action === 'UPDATE' && form.getValues('referralStatus') === 'Void') {
        description =
          'Determinant has been updated successfully. Void items will no longer appear in the list. Please verify in Salesforce.'
        toastDuration = 10000
      }

      toast({
        title: 'Success',
        description,
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: toastDuration,
      })

      if (action === 'CREATE') {
        window.location.hash = 'social-determinants-' + data.id
      }

      onSuccess?.({
        action,
        formValues: payload,
      })
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'errorCode' in err &&
        'error' in err &&
        err.errorCode === 'BAD_REQUEST'
      ) {
        toast({
          title: 'Error',
          description: err.error as string,
          variant: 'destructive',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
        return
      }
      toast({
        title: 'Error',
        description:
          action === 'CREATE'
            ? 'Failed to create determinant'
            : 'Failed to update detemrinant',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  const referralStatusOptions = useMemo(() => {
    // options is removed but existing data can still be shown
    const removedItems = ['Receiving Services', 'Did Not Qualify']

    return OPTIONS_SOCIAL_DETERMINANT_OUTCOME.filter(
      (item) => !removedItems.includes(item.id)
    )
  }, [])

  const renderForm = useCallback(() => {
    const CREATE_FORM_ORDER = [
      'determinantType',
      'sdohLevel',
      'need',
      'reason',
    ] as const

    const UPDATE_FORM_ORDER = [
      'gapName',
      'need',
      'sdohLevel',
      'reason',
      'dateOfReferral',
      'referralStatus',
      'pendingStatusReason',
      'referralNote',
    ] as const

    const ORDER = action == 'UPDATE' ? UPDATE_FORM_ORDER : CREATE_FORM_ORDER

    return (
      <div className="space-y-6">
        {ORDER.map((formName) => {
          if (formName === 'determinantType') {
            return (
              <div className="space-y-1" key={formName}>
                <label className="text-md text-warm-grey">
                  Social Determinant Type
                  <Popover>
                    <PopoverTrigger>
                      <FontAwesomeIcon
                        icon={faInfoCircle}
                        className="w-3 h-3 text-warm-grey cursor-pointer ml-1.5"
                      />
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[261px] p-0 z-[999]"
                      side="right"
                      arrowClassName="[&_rect]:fill-bg-info [&_path]:fill-bg-info"
                      align="start"
                      alignOffset={-16}
                    >
                      <div className="bg-bg-info px-4 py-3 flex items-center">
                        <FontAwesomeIcon
                          icon={faInfoCircle}
                          className="w-4 h-4 text-info-text ml-1"
                        />
                        <span className="ml-1 text-md text-info-text">
                          Duplication and Quantity Rules
                        </span>
                      </div>
                      <div className="p-4 space-y-4 text-neutral-primary">
                        <div>
                          <p className="text-heading-md font-semibold">
                            Medical Need
                          </p>
                          <p className="text-body-md">
                            {
                              'Duplicates allowed, but each record must have a unique "Need" value.'
                            }
                          </p>
                        </div>
                        <div>
                          <p className="text-heading-md font-semibold">
                            Care & Support Gaps
                          </p>
                          <p className="text-body-md">
                            Limited to a maximum of 2 records to be active at
                            once.
                          </p>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </label>
                <Controller
                  name="determinantType"
                  control={form.control}
                  render={(controller) => (
                    <SelectBox
                      placeholder="Select determinant type"
                      options={determinantTypeOptions.sort(
                        // Sort options alphabetically
                        (a, b) => a.name.localeCompare(b.name)
                      )}
                      selected={determinantTypeOptions.filter(
                        (o) =>
                          o.id?.toLowerCase() ===
                          controller.field.value?.toLowerCase()
                      )}
                      className="!mt-0"
                      errorMessage={controller.fieldState.error?.message}
                      onChange={(value) => {
                        controller.field.onChange(value?.[0]?.id)

                        const isAbuseOrNeglect = value.some(
                          (item: any) =>
                            item.name === 'Abuse or Neglect Situation'
                        )
                        form.setValue('need', '')

                        if (isAbuseOrNeglect) {
                          form.setValue(
                            'priority',
                            OPTIONS_SOCIAL_DETERMINANT_PRIORITY.filter(
                              (o) => o.id === 'Urgent'
                            )?.[0]?.id
                          )
                        } else {
                          form.setValue(
                            'priority',
                            OPTIONS_SOCIAL_DETERMINANT_PRIORITY.filter(
                              (o) => o.id === 'Normal'
                            )?.[0]?.id
                          )
                        }
                      }}
                    />
                  )}
                />
              </div>
            )
          }

          if (formName === 'sdohLevel') {
            return (
              <Controller
                key={formName}
                name="sdohLevel"
                control={form.control}
                render={(controller) => (
                  <SelectBox
                    label="SDOH Level"
                    placeholder="Select level"
                    options={OPTIONS_SOCIAL_DETERMINANT_LEVEL}
                    selected={OPTIONS_SOCIAL_DETERMINANT_LEVEL.filter(
                      (o) =>
                        o.id?.toLowerCase() ===
                        controller.field.value?.toLowerCase()
                    )}
                    errorMessage={controller.fieldState.error?.message}
                    onChange={(value) => {
                      controller.field.onChange(value?.[0]?.id)
                    }}
                  />
                )}
              />
            )
          }

          // if (formName === 'priority') {
          //   return (
          //     <Controller
          //       key={formName}
          //       name="priority"
          //       control={form.control}
          //       render={(controller) => (
          //         <SelectBox
          //           label="Priority"
          //           placeholder="Select priority"
          //           options={OPTIONS_SOCIAL_DETERMINANT_PRIORITY}
          //           selected={OPTIONS_SOCIAL_DETERMINANT_PRIORITY.filter(
          //             (o) =>
          //               o.id?.toLowerCase() ===
          //               controller.field.value?.toLowerCase()
          //           )}
          //           errorMessage={controller.fieldState.error?.message}
          //           onChange={(value) => {
          //             controller.field.onChange(value?.[0]?.id)
          //           }}
          //         />
          //       )}
          //     />
          //   )
          // }

          if (formName === 'dateOfReferral') {
            return (
              <Controller
                key={formName}
                name="dateOfReferral"
                control={form.control}
                render={(controller) => (
                  <DatePicker
                    label="Date of referral"
                    errorMessage={
                      controller?.fieldState.error?.message as string
                    }
                    onDateSelected={(date) => {
                      if (date) {
                        controller.field.onChange(format(date, 'yyyy-MM-dd'))
                      }
                    }}
                    selected={
                      controller.field.value
                        ? parse(
                            controller.field.value,
                            'yyyy-MM-dd',
                            new Date()
                          )
                        : undefined
                    }
                  />
                )}
              />
            )
          }

          if (formName === 'need') {
            {
              return (
                (determinantTypeOptions.find(
                  (i) => i.id === form.watch('determinantType')
                )?.name === 'Medical Need' ||
                  defaultValues?.gapName === 'Medical Need') && (
                  <Controller
                    key={formName}
                    name="need"
                    control={form.control}
                    render={(controller) => (
                      <SelectBox
                        label="Need"
                        placeholder="Select need"
                        options={OPTIONS_SOCIAL_DETERMINANT_MEDICAL_NEED.map(
                          (item) => {
                            if (pendingMedicalNeeds?.includes(item.id)) {
                              return {
                                ...item,
                                name: `${item.name}`,
                                disabled: true,
                              }
                            }
                            return item
                          }
                        )}
                        selected={OPTIONS_SOCIAL_DETERMINANT_MEDICAL_NEED.filter(
                          (o) =>
                            o.id?.toLowerCase() ===
                            controller.field.value?.toLowerCase()
                        )}
                        errorMessage={controller.fieldState.error?.message}
                        onChange={(value) => {
                          controller.field.onChange(value?.[0]?.id)
                        }}
                      />
                    )}
                  />
                )
              )
            }
          }

          if (formName === 'referralStatus') {
            return (
              <Controller
                key={formName}
                name="referralStatus"
                control={form.control}
                render={(controller) => {
                  const valueNotInOptions =
                    controller.field.value &&
                    !referralStatusOptions.find(
                      (o) => o.id === controller.field.value
                    )

                  const selected = OPTIONS_SOCIAL_DETERMINANT_OUTCOME.filter(
                    (o) => o.id === controller.field.value
                  )

                  return (
                    <SelectBox
                      label="Referral status"
                      placeholder={
                        valueNotInOptions
                          ? controller.field.value
                          : 'Select status'
                      }
                      options={referralStatusOptions}
                      selected={selected}
                      errorMessage={controller.fieldState.error?.message}
                      onChange={(value) => {
                        controller.field.onChange(value?.[0]?.id)
                      }}
                    />
                  )
                }}
              />
            )
          }

          if (formName === 'referralNote') {
            return (
              <div className="space-y-1" key={formName}>
                <label htmlFor="referralNote" className="text-neutral-dark">
                  Referral note
                </label>
                <Controller
                  name="referralNote"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Textarea
                      id="referralNote"
                      placeholder="Type here"
                      className="h-[75px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark"
                      rows={3}
                      errorMessage={fieldState.error?.message}
                      appendErrorDom={!!fieldState.error?.message}
                      {...field}
                    />
                  )}
                />
              </div>
            )
          }

          if (
            formName === 'pendingStatusReason' &&
            form.watch('referralStatus') === 'Pending'
          ) {
            return (
              <div className="space-y-1" key={formName}>
                <label
                  htmlFor="pendingStatusReason"
                  className="text-neutral-dark"
                >
                  Pending status reason
                </label>
                <Controller
                  name="pendingStatusReason"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Textarea
                      id="reason"
                      placeholder="Type here"
                      className="h-[75px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark"
                      rows={3}
                      errorMessage={fieldState.error?.message}
                      appendErrorDom={!!fieldState.error?.message}
                      {...field}
                    />
                  )}
                />
              </div>
            )
          }

          if (formName === 'reason') {
            return (
              <div className="space-y-1" key={formName}>
                <label htmlFor="reason" className="text-neutral-dark">
                  Reason {action === 'UPDATE' && 'to create SDOH'}
                </label>
                <Controller
                  name="reason"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Textarea
                      id="reason"
                      placeholder="Type here"
                      className="h-[75px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark"
                      rows={3}
                      errorMessage={fieldState.error?.message}
                      appendErrorDom={!!fieldState.error?.message}
                      {...field}
                    />
                  )}
                />
              </div>
            )
          }

          if (formName === 'gapName') {
            return (
              <div className="space-y-1" key={formName}>
                <label htmlFor="gapName" className="text-neutral-dark">
                  Name
                </label>
                <Controller
                  name="gapName"
                  control={form.control}
                  render={(controller) => (
                    <Input
                      id="reason"
                      placeholder="Type here"
                      disabled={action === 'UPDATE'}
                      className="!px-3"
                      errorMessage={controller.fieldState.error?.message}
                      appendErrorDom={!!controller.fieldState.error?.message}
                      {...controller.field}
                    />
                  )}
                />
              </div>
            )
          }
        })}
      </div>
    )
  }, [action, defaultValues?.gapName, determinantTypeOptions])

  return (
    <Drawer
      open={open}
      direction="right"
      onOpenChange={(isOpen) => {
        if (mutation.isPending) {
          return
        }

        onOpenChange(isOpen)

        if (!isOpen) {
          form.reset({})
        }
      }}
    >
      <DrawerContent className="max-h-full overflow-hidden pb-16">
        <DrawerHeader>
          <DrawerTitle>
            {action === 'CREATE'
              ? 'Add determinant'
              : defaultValues?.gapName + ' - Care Barrier'}
          </DrawerTitle>
        </DrawerHeader>
        <form
          className="flex flex-col overflow-y-auto p-4 h-full"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {renderForm()}
          <div className="flex gap-2 items-center mt-6 fixed bottom-0 left-0 w-full p-4 bg-white border-t border-border-secondary shadow-md">
            <Button
              type="submit"
              variant="primary"
              className="relative"
              disabled={mutation.isPending}
            >
              {mutation.isPending && <Spinner className="w-4 h-4 absolute" />}
              <span
                className={mutation.isPending ? 'opacity-0' : 'opacity-100'}
              >
                {action === 'CREATE' ? 'Add determinant' : 'Save changes'}
              </span>
            </Button>
            <DrawerClose asChild>
              <Button
                type="button"
                variant="outline"
                className="relative"
                disabled={mutation.isPending}
              >
                Discard
              </Button>
            </DrawerClose>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

export default AddSocialDeterminant

