import { capitalize, cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import {
  submitBiometricScheme,
  SubmitForm,
} from '@/statics/form-specs/submit-biometric'
import { yupResolver } from '@hookform/resolvers/yup'
import {
  Button,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from '@monogram/ui'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import {
  FC,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import BiometricLabsForm from '../biometric-form/labs'
import BiometricVitalsForm from '../biometric-form/vitals'
import { DatePicker } from '../ui/date-picker'
import SelectBox from '../ui/select-box'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { useSiteState } from '@/providers/site-provider'
const Drawer = dynamic(() => import('@monogram/ui').then((mod) => mod.Drawer), {
  ssr: false,
})
const DrawerTrigger = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerTrigger),
  {
    ssr: false,
  }
)
const DrawerContent = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerContent),
  {
    ssr: false,
  }
)
const DrawerHeader = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerHeader),
  {
    ssr: false,
  }
)
const DrawerTitle = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerTitle),
  {
    ssr: false,
  }
)

const tabs = ['result', 'vitals']

export type AddBiometricHandle = {
  open: () => void
}

interface AddBiometricProps {
  only: 'vitals' | 'result'
  onSubmitted?: () => void
  drawerOnly?: boolean
}
const AddBiometric = forwardRef<AddBiometricHandle, AddBiometricProps>(
  ({ only, onSubmitted, drawerOnly }, ref) => {
    const { siteSettings } = useSiteState()
    const patientDetail = useSelector((state: RootState) => state.patient.data)
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState<Date>()
    const [formType, setFormType] = useState<'result' | 'vitals'>(
      only || 'result'
    )
    const [pending, setPending] = useState(false)
    const { toast } = useToast()
    const {
      register,
      handleSubmit,
      control,
      watch,
      setValue,
      reset,
      trigger,
      formState: { errors },
    } = useForm<SubmitForm>({
      defaultValues: {
        RecordTypeId:
          formType === 'result'
            ? siteSettings?.LABS_RECORD_TYPE_ID
            : siteSettings?.VITALS_RECORD_TYPE_ID,
        Patient__c: patientDetail?.patientId,
        // Date__c: format(date, 'yyyy-MM-dd'),
      },
      resolver: yupResolver(submitBiometricScheme(formType)),
      mode: 'onChange',
      reValidateMode: 'onChange',
    })
    const systolic = watch('body.Blood_Pressure_Systolic__c')
    const diastolic = watch('body.Blood_Pressure_Diastolic__c')

    useImperativeHandle(ref, () => ({
      open: () => {
        setOpen(true)
      },
    }))

    useEffect(() => {
      trigger('body.Blood_Pressure_Diastolic__c')
    }, [systolic])
    useEffect(() => {
      trigger('body.Blood_Pressure_Systolic__c')
    }, [diastolic])

    useEffect(() => {
      if (only) {
        setFormType(only)
        if (only === 'vitals') {
          setDate(new Date())
          setValue('Date__c', format(new Date(), 'yyyy-MM-dd'))
        }
      }
    }, [only, open])
    useEffect(() => {
      if (patientDetail) {
        setValue('Patient__c', patientDetail.patientId)
      }
    }, [patientDetail])

    useEffect(() => {
      if (formType === 'vitals') {
        setValue('RecordTypeId', siteSettings?.VITALS_RECORD_TYPE_ID || '')
      } else {
        setValue('RecordTypeId', siteSettings?.LABS_RECORD_TYPE_ID || '')
      }
    }, [formType, siteSettings])

    const resetForm = () => {
      reset()
      setDate(undefined)
      setValue('Date__c', '')
      setValue(
        'RecordTypeId',
        (formType === 'result'
          ? siteSettings?.LABS_RECORD_TYPE_ID
          : siteSettings?.VITALS_RECORD_TYPE_ID) || ''
      )
      setValue('Patient__c', patientDetail!.patientId)
      setOpen(false)
    }

    const onSubmit: SubmitHandler<SubmitForm> = async (formData) => {
      setPending(true)
      const payload = {
        ...formData,
        ...formData.body,
        Biometrics_Source__c: formData.Biometrics_Source__c?.[0]?.id,
        Reason_Unable_to_Obtain_Blood_Pressure__c:
          formData.body?.Reason_Unable_to_Obtain_Blood_Pressure__c?.[0]?.id,
        BP_Obtained__c: formData.body?.BP_Obtained__c?.[0]?.id,
        Other_BP_Details__c: formData.body?.Other_BP_Details__c?.[0]?.id,
        Pain_Scale_Assessment_1_10__c:
          formData.body?.Pain_Scale_Assessment_1_10__c?.[0]?.id,
        Cuff_Size__c: formData.body?.Cuff_Size__c?.[0]?.id,
        Position__c: formData.body?.Position__c?.[0]?.id,
        Location__c: formData.body?.Location__c?.[0]?.id,
        Bone_Mineral_Density_DXA__c:
          formData.body?.Bone_Mineral_Density_DXA__c?.[0]?.id,
        Mammogram__c: formData.body?.Mammogram__c?.[0]?.id,
        Spirometry_Panel__c: formData.body?.Spirometry_Panel__c?.[0]?.id,
        Pulmonary_Function_Test_Panel__c:
          formData.body?.Pulmonary_Function_Test_Panel__c?.[0]?.id,
        FEV_1_Quality__c: formData.body?.FEV_1_Quality__c?.[0]?.id,
        FVC_Quality__c: formData.body?.FVC_Quality__c?.[0]?.id,
        Spirometry_Testing_Interpretation__c:
          formData.body?.Spirometry_Testing_Interpretation__c?.[0]?.id,
        Flexible_Sigmoidoscopy__c:
          formData.body?.Flexible_Sigmoidoscopy__c?.[0]?.id,
        CT_Colonography__c: formData.body?.CT_Colonography__c?.[0]?.id,
        Colonoscopy__c: formData.body?.Colonoscopy__c?.[0]?.id,
      }
      delete payload.body

      if (formType === 'result') {
        delete payload.Date_Time_BP_Taken__c
      }

      Object.keys(payload).forEach(
        (key) => !payload[key] && delete payload[key]
      )

      const res = await fetch('/api/add-biometric', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })
      const data = await res.json()
      if (!data.success) {
        const message = data.map((e: any) => e.message).join(', ')
        toast({
          description: message || `Biometric (${formType}) failed to add`,
          variant: 'destructive',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
      } else {
        toast({
          description: `Biometric (${formType}) added successfully`,
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
        resetForm()
        setOpen(false)
        onSubmitted && onSubmitted()
      }
      setPending(false)
    }
    return (
      <Drawer direction="right" open={open} onOpenChange={setOpen}>
        {!drawerOnly && (
          <DrawerTrigger asChild>
            <Button variant="primary">Add record</Button>
          </DrawerTrigger>
        )}
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Add record</DrawerTitle>
          </DrawerHeader>

          <form
            className="flex flex-col gap-2 overflow-y-auto"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex flex-col p-4 gap-3 shadow-md">
              <div className="flex gap-4 items-start">
                <div className="flex-1">
                  <Controller
                    name="Date__c"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        label="Date"
                        errorMessage={errors.Date__c?.message as string}
                        onDateSelected={(date) => {
                          if (date) {
                            field.onChange(format(date, 'yyyy-MM-dd'))
                          }
                          setDate(date)
                        }}
                        selected={date}
                        maxDate={new Date()}
                      />
                    )}
                  />
                </div>
                <div className="flex-[2]">
                  <Controller
                    name="Biometrics_Source__c"
                    control={control}
                    render={({ field }) => (
                      <SelectBox
                        label="Source"
                        placeholder="Select Source"
                        options={[
                          {
                            id: 'Obtained by Monogram',
                            name: 'Obtained During Appointment with Monogram Health',
                          },
                          {
                            id: 'Administrative Data/Medical Records',
                            name: 'Administrative Data/Medical Records',
                          },
                          { id: 'Member Reported', name: 'Member Reported' },
                          {
                            id: 'In-Home Point-of-Care Testing',
                            name: 'In-Home Point-of-Care Testing',
                          },
                          { id: 'Health Gorilla', name: 'Health Gorilla' },
                          { id: 'Athena', name: 'Athena' },
                          { id: 'Experian', name: 'Experian' },
                        ]}
                        {...field}
                        selected={field.value}
                        errorMessage={
                          errors.Biometrics_Source__c?.message as string
                        }
                      />
                    )}
                  />
                </div>
              </div>
            </div>
            <div
              className={cn([
                'max-h-[calc(100vh-230px)]',
                only ? 'border-slate rounded-sm shadow-md' : '',
              ])}
            >
              {only === 'vitals' ? (
                <div className="flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-230px)] p-4 pb-[130px] bg-site-background">
                  <BiometricVitalsForm
                    register={register}
                    control={control}
                    watch={watch}
                    errors={errors}
                    setValue={setValue}
                  />
                </div>
              ) : only === 'result' ? (
                <div className="flex flex-col gap-4 max-h-[calc(100vh-230px)] p-4 bg-site-background">
                  <BiometricLabsForm
                    register={register}
                    control={control}
                    watch={watch}
                    errors={errors}
                  />
                </div>
              ) : (
                <Tabs
                  value={formType}
                  onValueChange={(tab) =>
                    setFormType(tab as 'result' | 'vitals')
                  }
                  className="border border-light-slate rounded-sm h-full"
                >
                  <TabsList className="flex w-full bg-white shadow-none border-b border-light-slate border-solid justify px-0-start m-0 p-0">
                    {tabs.map((tab, index) => (
                      <TabsTrigger
                        key={index}
                        className={cn([
                          'border-b-2 border-solid h-full shadow-none rounded-[0px] text-base text-neutral-secondary active:text-dark-green py-3',
                        ])}
                        value={tab}
                      >
                        {capitalize(tab)}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  <TabsContent
                    value={formType}
                    className="flex flex-col gap-4 overflow-y-auto max-h-[calc(100%-45px)] p-4"
                  >
                    {formType === 'vitals' ? (
                      <BiometricVitalsForm
                        register={register}
                        control={control}
                        watch={watch}
                        errors={errors}
                        setValue={setValue}
                      />
                    ) : (
                      <BiometricLabsForm
                        register={register}
                        control={control}
                        watch={watch}
                        errors={errors}
                      />
                    )}
                  </TabsContent>
                </Tabs>
              )}
            </div>
            <div className="flex gap-2 items-center mt-3">
              <Button
                type="submit"
                variant="primary"
                className="relative ml-4 px-7"
                disabled={pending}
              >
                {pending && <Spinner className="w-4 h-4 absolute" />}
                <span className={cn([pending ? 'opacity-0' : 'opacity-100'])}>
                  Save
                </span>
              </Button>
              <Button
                type="reset"
                variant="outline"
                className="relative"
                onClick={resetForm}
              >
                Discard
              </Button>
            </div>
          </form>
        </DrawerContent>
      </Drawer>
    )
  }
)

AddBiometric.displayName = 'AddBiometric'

export default AddBiometric

