import SelectBox from '@/components/ui/select-box'
import { OPTIONS_SOCIAL_DETERMINANT_OUTCOME } from '@/statics/constants'
import { yupResolver } from '@hookform/resolvers/yup'
import { Button } from '@/components/ui/button'
import { DrawerClose } from '@/components/ui/drawer'
import React, { FC, useCallback, useEffect, useMemo } from 'react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { addReferralSchema } from '../schemas'
import * as yup from 'yup'
import { Textarea } from '@/components/ui/text-area'
import { DatePicker } from '@/components/ui/date-picker'
import { format, parse } from 'date-fns'
import { useQueryClient } from '@tanstack/react-query'
import { socialDeterminantQueryKeys } from '@/services/keys'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { useSocialDeterminantsTypesPicklistQuery } from '@/services/social-determinants-types-picklist-query'
import { SocialDeterminant } from '@/types/data'
import {
  CreateOrUpdateSocialDeterminantsReferralPayload,
  useCreateOrUpdateSocialDeterminantsReferralMutation,
} from '@/services/add-or-update-social-determinants-referral-mutation'

interface Props {
  id?: string
  focusTarget?: string
  determinant: SocialDeterminant
  open: boolean
  onOpenChange?: (isOpen: boolean) => void
  defaultValues?: Record<string, any>
}

const AddReferralDialog: FC<Props> = ({
  id,
  focusTarget,
  determinant,
  open,
  defaultValues,
  onOpenChange,
}) => {
  const form = useForm({
    mode: 'onChange',
    reValidateMode: 'onChange',
    values: {
      dateOfReferral: format(new Date(), 'yyyy-MM-dd'),
      referralOutcome: 'Pending',
      ...defaultValues,
    },
    resolver: yupResolver(addReferralSchema as yup.AnyObjectSchema),
  })

  useEffect(() => {
    if (!open) {
      form.reset({})
    }
  }, [open])

  const action = !id ? 'CREATE' : 'UPDATE'

  const picklistQuery = useSocialDeterminantsTypesPicklistQuery()

  const availableToPick = useMemo(() => {
    return (
      picklistQuery.data
        ?.filter((item) => item.sdoh === determinant.careBarrierType)
        .map((item) => ({ id: item.cbo, name: item.cbo })) ?? []
    )
  }, [picklistQuery.data, determinant.careBarrierType])

  const patientId = useSelector((state: RootState) => state.patient.id)
  const queryClient = useQueryClient()
  const mutation = useCreateOrUpdateSocialDeterminantsReferralMutation()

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
      if (!patientId) {
        throw new Error('No patient')
      }

      const payload: CreateOrUpdateSocialDeterminantsReferralPayload = {
        id,
        patientId,
        // already handled by SF
        // name: determinant.gapName + ' - ' + formData.communityBasedOrganization,
        referralOutcome: formData.referralOutcome,
        parentCareBarrierId: determinant.id,
        dateOfReferral: formData.dateOfReferral,
        cbo: formData.communityBasedOrganization,
        organizationAddressAndContactInfo:
          formData.organizationAddressAndContactInfo,
        otherOrganizationAddressInfo: formData.otherOrganizationAddressInfo,
        referralNotes: formData.referralNotes,
        dueDate: formData.dueDate,
      }

      const data = await mutation.mutateAsync(payload)

      if (!data.success) {
        throw data
      }

      onOpenChange?.(false)

      toast({
        title: 'Success',
        description:
          action === 'CREATE'
            ? 'Referral created successfully'
            : 'Referral updated successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })

      queryClient.invalidateQueries({
        queryKey: socialDeterminantQueryKeys.list(patientId),
      })
      queryClient.invalidateQueries({
        queryKey: socialDeterminantQueryKeys.referralList(
          patientId,
          determinant.id
        ),
      })
    } catch (err) {
      if (Array.isArray(err)) {
        const firstError = err[0] as { message: string }
        toast({
          title: 'Error',
          description: firstError.message || 'Something went wrong',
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
            ? 'Failed to create referral'
            : 'Failed to update referral',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  const renderForm = useCallback(() => {
    const CREATE_FORM_ORDER = [
      'communityBasedOrganization',
      'organizationAddressAndContactInfo',
      'otherOrganizationAddressInfo',
      'dateOfReferral',
      // 'referralOutcome',
      'referralNotes',
    ] as const

    const UPDATE_FORM_ORDER = [
      'communityBasedOrganization',
      'dueDate',
      'referralOutcome',
      'referralNotes',
      '-',
      'dateOfReferral',
      'organizationAddressAndContactInfo',
      'otherOrganizationAddressInfo',
    ] as const

    const ORDER = id ? UPDATE_FORM_ORDER : CREATE_FORM_ORDER

    return (
      <div className="space-y-6">
        {ORDER.map((formName) => {
          if (formName === '-') {
            return (
              <div className="h-px w-full bg-border-secondary" key={formName} />
            )
          }

          if (formName === 'communityBasedOrganization') {
            return (
              <Controller
                key={formName}
                name="communityBasedOrganization"
                control={form.control}
                render={(controller) => (
                  <SelectBox
                    label="Community based organizations"
                    isLoading={picklistQuery.isLoading}
                    placeholder="Select option"
                    options={availableToPick}
                    disabled={action === 'UPDATE'}
                    selected={availableToPick.filter(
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

          if (formName === 'dueDate') {
            return (
              <Controller
                key={formName}
                name="dueDate"
                control={form.control}
                render={(controller) => (
                  <DatePicker
                    label="Due date"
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

          if (formName === 'organizationAddressAndContactInfo') {
            return (
              <div key={formName}>
                <label
                  htmlFor="organizationAddressAndContactInfo"
                  className="text-neutral-dark"
                >
                  Organization Address and Contact Info
                </label>
                <Controller
                  name="organizationAddressAndContactInfo"
                  control={form.control}
                  render={(controller) => (
                    <Textarea
                      id="organizationAddressAndContactInfo"
                      placeholder="Type here"
                      className="h-[75px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark mt-1"
                      rows={3}
                      errorMessage={controller?.fieldState.error?.message}
                      appendErrorDom={!!controller?.fieldState.error?.message}
                      {...controller.field}
                    />
                  )}
                />
              </div>
            )
          }

          if (formName === 'otherOrganizationAddressInfo') {
            return (
              <div key={formName}>
                <label
                  htmlFor="otherOrganizationAddressInfo"
                  className="text-neutral-dark"
                >
                  Other Organization Address Info
                </label>
                <Controller
                  name="otherOrganizationAddressInfo"
                  control={form.control}
                  render={(controller) => (
                    <Textarea
                      id="otherOrganizationAddressInfo"
                      placeholder="Type here"
                      className="h-[75px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark mt-1"
                      rows={3}
                      errorMessage={controller?.fieldState.error?.message}
                      appendErrorDom={!!controller?.fieldState.error?.message}
                      {...controller.field}
                    />
                  )}
                />
              </div>
            )
          }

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
          if (formName === 'referralOutcome') {
            return (
              <Controller
                key={formName}
                name="referralOutcome"
                control={form.control}
                render={(controller) => (
                  <SelectBox
                    label="Referral outcome"
                    placeholder="Select outcome"
                    options={OPTIONS_SOCIAL_DETERMINANT_OUTCOME}
                    selected={OPTIONS_SOCIAL_DETERMINANT_OUTCOME.filter(
                      (o) => o.id === controller.field.value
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
          if (formName === 'referralNotes') {
            return (
              <div key={formName}>
                <label htmlFor="referralNotes" className="text-neutral-dark">
                  Referral note
                </label>
                <Controller
                  name="referralNotes"
                  control={form.control}
                  render={(controller) => (
                    <Textarea
                      id="referralNotes"
                      placeholder="Type here"
                      className="h-[75px] w-full py-[6px] !px-3  !ring-transparent  rounded-[8px] text-neutral-dark"
                      rows={3}
                      errorMessage={controller?.fieldState.error?.message}
                      appendErrorDom={!!controller?.fieldState.error?.message}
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
  }, [id, availableToPick])

  return (
    <Drawer
      direction="right"
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange?.(isOpen)
      }}
    >
      <DrawerContent className="max-h-full overflow-hidden pb-16">
        <DrawerHeader>
          <DrawerTitle>{id ? defaultValues?.name : 'Add Referral'}</DrawerTitle>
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
                {action === 'CREATE' ? 'Add referral' : 'Save changes'}
              </span>
            </Button>
            <DrawerClose asChild>
              <Button type="button" variant="outline" className="relative">
                Discard
              </Button>
            </DrawerClose>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

export default AddReferralDialog

