import { cn } from '@/libs/utils'
// @monogram/ui import removed
import {
  FC,
  useEffect,
  useState,
  useMemo,
  useContext,
  useCallback,
} from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'
import { BiometricData, VitalsBiometricData } from '@/types/data'
import BiometricVitalsForm from './vitals'
import { submitBiometricScheme, SubmitForm } from './submit-biometric'
import { yupResolver } from '@hookform/resolvers/yup'
import dynamic from 'next/dynamic'
import EditLabsBiometric from './labs'
import { biometricResultsCompactViewFields } from '@/libs/biometric-fields'
import { PatientContext } from '@/providers/patient-provider'
const DrawerContent = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerContent),
  { ssr: false }
)
const DrawerHeader = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerHeader),
  { ssr: false }
)
const DrawerTitle = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerTitle),
  { ssr: false }
)
const DrawerClose = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerClose),
  { ssr: false }
)
interface EditBiometricProps {
  only: 'vitals' | 'result'
  onSubmitted?: () => void
  editData?: BiometricData | VitalsBiometricData[] | null
  isEditMode?: boolean
  onEditComplete?: (value: boolean) => void
  onCancel?: () => void
  asChild?: boolean
}

const EditBiometric: FC<EditBiometricProps> = ({
  only,
  onSubmitted,
  editData,
  isEditMode = false,
  onEditComplete,
  onCancel,
}) => {
  const { toast } = useToast()
  const [Loading, setIsLoading] = useState(false)
  const { profile } = useContext(PatientContext)
  const [isFormPopulated, setIsFormPopulated] = useState(false)

  const formType = useMemo(() => only || 'result', [only])
  const originalDefaultValues = useMemo(() => {
    if (!editData) return { body: {} }

    const dataToUse = Array.isArray(editData) ? editData[0] : editData
    if (!dataToUse || !dataToUse.values) return { body: {} }

    const formData: Record<string, any> = { body: {} }

    const selectFields = [
      'Location__c',
      'Position__c',
      'Pain_Scale_Assessment_1_10__c',
      'Cuff_Size__c',
      'Reason_Unable_to_Obtain_Blood_Pressure__c',
    ]

    Object.keys(dataToUse.values).forEach((key) => {
      const value = (dataToUse.values as Record<string, any>)[key]
      if (
        key !== 'CreatedDate' &&
        value !== null &&
        value !== '' &&
        value !== undefined
      ) {
        if (key === 'BP__c' && typeof value === 'string') {
          const bpMatch = value.match(/(\d+)\s*\/\s*(\d+)/)
          if (bpMatch) {
            const [, systolic, diastolic] = bpMatch
            formData.body['Blood_Pressure_Systolic__c'] = systolic
            formData.body['Blood_Pressure_Diastolic__c'] = diastolic
          }
          formData.body[key] = value
        } else if (Array.isArray(value)) {
          formData.body[key] = value
        } else if (selectFields.includes(key)) {
          const stringValue = String(value)
          formData.body[key] = [{ id: stringValue, name: stringValue }]
        } else if (key === 'Unable_to_Obtain_Blood_Pressure__c') {
          formData.body[key] =
            typeof value === 'boolean' ? value : value === 'True'
        } else if (
          key === 'Height_Feet_Inches__c' &&
          typeof value === 'string'
        ) {
          const heightMatch = value.match(/(\d+)\s*['ft ]\s*(\d+)?/)
          if (heightMatch) {
            const feet = heightMatch[1]
            const inches = heightMatch[2] || '0'
            formData.body['Height_Feet__c'] = feet
            formData.body['Height_Inches__c'] = inches
          }
          formData.body[key] = value
        } else {
          formData.body[key] = value
        }
      }
    })

    return formData
  }, [editData])

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors, isDirty },
  } = useForm<SubmitForm>({
    defaultValues: originalDefaultValues,
    mode: 'onChange',
    reValidateMode: 'onChange',
    resolver: yupResolver(submitBiometricScheme(formType)),
  })

  const recordId = Array.isArray(editData) ? editData[0]?.id : editData?.id
  const CreatedById = (Array.isArray(editData) ? editData[0] : editData)?.values
    ?.CreatedById
  const isFieldsDisabled = useMemo(() => {
    return false // Disabled for local testing
    // return profile?.id !== CreatedById
  }, [profile?.id, CreatedById])

  const isSaveDisabled = useMemo(() => {
    return Loading || !isDirty || isFieldsDisabled
  }, [Loading, isDirty, isFieldsDisabled])

  const handleClose = useCallback(() => {
    reset(originalDefaultValues)
    setIsFormPopulated(false)

    if (onCancel) onCancel()
    if (onEditComplete) onEditComplete(false)
  }, [onCancel, onEditComplete, reset, originalDefaultValues])

  const handleCancel = useCallback(() => {
    reset(originalDefaultValues)
    setIsFormPopulated(false)

    if (onCancel) onCancel()
  }, [onCancel, reset, originalDefaultValues])

  useEffect(() => {
    if (
      editData &&
      isEditMode &&
      !isFormPopulated &&
      Object.keys(originalDefaultValues.body || {}).length > 0
    ) {
      reset(originalDefaultValues)
      setIsFormPopulated(true)
    }
  }, [editData, isEditMode, isFormPopulated, originalDefaultValues, reset])

  useEffect(() => {
    setIsFormPopulated(false)
  }, [editData])
  const onSubmit: SubmitHandler<SubmitForm> = async (formData) => {
    const compactKeys = biometricResultsCompactViewFields.map((f) => f.key)

    const filteredBody =
      formType === 'vitals'
        ? formData.body || {}
        : (Object.keys(formData.body || {}) as string[])
            .filter((key) =>
              compactKeys.includes(key as (typeof compactKeys)[number])
            )
            .reduce(
              (acc, key) => {
                const value = formData.body?.[key as keyof typeof formData.body]
                if (value !== undefined) {
                  acc[key] = value
                }
                return acc
              },
              {} as Record<string, any>
            )

    setIsLoading(true)

    let payload: { [name: string]: any } = {}
    const excludedFields = [
      'BMI__c',
      'Height_Feet_Inches__c',
      'BP__c',
      'CreatedById',
      'CreatedByName',
    ]

    Object.keys(filteredBody).forEach((key) => {
      if (excludedFields.includes(key)) return

      const value = filteredBody[key]

      if (
        Array.isArray(value) &&
        value.length > 0 &&
        value[0]?.name !== undefined
      ) {
        if (key === 'Pain_Scale_Assessment_1_10__c') {
          payload[key] = String(value[0].name)
        } else {
          payload[key] = value[0].name
        }
      } else if (typeof value === 'boolean') {
        payload[key] = value ? 'True' : 'False'
      } else if (value !== undefined) {
        payload[key] = value
      }
    })

    Object.keys(formData).forEach((key) => {
      if (key !== 'body' && !excludedFields.includes(key)) {
        payload[key] = formData[key]
      }
    })

    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) delete payload[key]
    })

    try {
      const res = await fetch(`/api/update-biometric/${recordId}`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) {
        throw new Error('Failed to update biometric')
      }

      const json = await res.json()

      if (json.success) {
        toast({
          description: 'Biometrics updated successfully',
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })

        if (onEditComplete) {
          setTimeout(() => {
            onEditComplete(false)
          }, 1500)
        }
        onSubmitted && onSubmitted()
      } else {
        const message = json[0]?.message || 'Failed to update biometric'
        throw new Error(message)
      }
    } catch (error) {
      console.error('Error updating biometric:', error)
      toast({
        description: 'Failed to update biometric',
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
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Edit record</DrawerTitle>
        <DrawerClose onClick={handleClose}>
          <div className="absolute right-4 top-4 p-1 h-6 w-6"></div>
        </DrawerClose>
      </DrawerHeader>

      <form
        className="flex flex-col gap-2 overflow-y-auto"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div
          className={cn([
            'max-h-[calc(100vh-110px)] bg-site-background ',
            only ? 'border-slate rounded-sm shadow-md' : '',
          ])}
        >
          {only === 'vitals' ? (
            <div className="flex flex-col gap-4 p-4 bg-site-background">
              <BiometricVitalsForm
                register={register}
                control={control}
                watch={watch}
                errors={errors}
                setValue={setValue}
                isDisabled={isFieldsDisabled}
              />
            </div>
          ) : only === 'result' ? (
            <div className="flex flex-col gap-4 p-4 bg-site-background">
              <EditLabsBiometric
                register={register}
                control={control}
                watch={watch}
                errors={errors}
                isDisabled={isFieldsDisabled}
              />
            </div>
          ) : null}
        </div>

        <div className="flex gap-2 items-center mt-3 absolute bottom-[16px]">
          {isFieldsDisabled ? (
            <HintComponent
              title="You can’t edit data entered by others."
              className="ml-4 mt-[-25px]"
            />
          ) : (
            <>
              <Button
                type="submit"
                variant="primary"
                className="relative ml-4 px-7"
                disabled={isSaveDisabled}
              >
                {Loading && <Spinner className="w-4 h-4 absolute" />}
                <span className={cn([Loading ? 'opacity-0' : 'opacity-100'])}>
                  Save Changes
                </span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="relative"
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </form>
    </DrawerContent>
  )
}

export default EditBiometric

