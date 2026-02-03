import SelectBox from '@/components/ui/select-box'
import { Textarea } from '@/components/ui/text-area'
import { buildMedicationPayload, cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import {
  howOftenOptions,
  medicationFormOptions,
  routeOptions,
  statusOptions,
  timesofDayOptions,
  useInstructionOptions,
} from '@/statics/constants'
import {
  Medication,
  MedicationPayload,
  MedicationStatement,
} from '@/types/data'
import { faTrash } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { yupResolver } from '@hookform/resolvers/yup'
// @monogram/ui import removed
import { useMutation, useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import React, { FC, useEffect, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { medicationForm } from './medication-form-schema'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'

interface MedicationFormProps extends React.HTMLAttributes<HTMLDivElement> {
  medication: Medication | MedicationStatement
  onDismiss: () => void
  onCancel: () => void
  onSave: (_medication: any) => void
}
const MedicationForm: FC<MedicationFormProps> = ({
  onDismiss,
  onSave,
  onCancel,
  medication,
  ...rest
}) => {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const encounterId = useSelector(
    (state: RootState) => state.patient.encounterId
  )
  const profile = useSelector((state: RootState) => state.user)
  const { toast } = useToast()
  const payloadRef = useRef<MedicationStatement | null>(null)
  const {
    data: medicationData,
    isLoading: isLoadingMedicationData,
    refetch: getMedicationData,
  } = useQuery({
    queryKey: [
      'medication',
      (medication as Medication)?.rxNormCode ||
        (medication as MedicationStatement)?.medication?.rxNormCode,
    ],
    queryFn: () =>
      fetch(
        `/api/medications-search?rxNormCode=${
          (medication as Medication)?.rxNormCode ||
          (medication as MedicationStatement)?.medication?.rxNormCode
        }&limit=1`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      ).then((res) => res.json()),
    enabled: false,
    refetchOnMount: false,
  })

  useEffect(() => {
    if ((medication as MedicationStatement)?.medicationDosage) {
      prefillForm((medication as MedicationStatement).medicationDosage!)
    }
    if (
      medication &&
      !(medication as Medication)?.route &&
      !(medication as MedicationStatement)?.medicationDosage?.route
    ) {
      getMedicationData()
    }
  }, [medication])

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: any) =>
      fetch('/api/save-medications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }).then((res) => res.json()),
    mutationKey: ['medication-upsert'],
    onSuccess: (data) => {
      toast({
        title: 'Success',
        description: 'Medication updated successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      onSave(payloadRef.current)
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to upsert medication',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    },
  })

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<any>({
    mode: 'onChange',
    reValidateMode: 'onChange',
    resolver: yupResolver(medicationForm(medication?.id)),
    defaultValues: {
      dose: (medication as MedicationStatement)?.medicationDosage?.dose,
      route: routeOptions.filter(
        (e) =>
          e.id ===
            (medication as MedicationStatement)?.medicationDosage?.route ||
          e.id === (medication as Medication)?.route
      ),
      unit: medicationFormOptions.filter(
        (e) =>
          e.id ===
            (medication as MedicationStatement)?.medicationDosage?.unit ||
          e.id === (medication as Medication)?.doseForm
      ),
      howOften: howOftenOptions.filter(
        (e) =>
          e.id ===
          (medication as MedicationStatement)?.medicationDosage?.howOften
      ),
      timesOfDay: timesofDayOptions.filter(
        (e) =>
          (medication as MedicationStatement)?.medicationDosage?.timeOfDay
            ?.split(';')
            .includes(e.id)
      ),
      comments: (medication as MedicationStatement)?.medicationDosage?.comments,
      useInstructions: useInstructionOptions.filter(
        (e) =>
          e.id ===
          (medication as MedicationStatement)?.medicationDosage?.howOften
      ),
      patientInstruction: (medication as MedicationStatement)?.medicationDosage
        ?.patientInstruction,
      status: [
        statusOptions.find(
          (e) => e.id === (medication as MedicationStatement)?.status
        ) || statusOptions[0],
      ],
      medicationDescription: (medication as MedicationStatement)
        ?.medicationDescription,
      sig: (medication as MedicationStatement)?.sig || '',
    },
  })

  const route = watch('route')
  const unit = watch('unit')
  const useInstruction = watch('useInstructions')
  const prefillForm = (med: any) => {
    if (!route || route.length === 0) {
      setValue(
        'route',
        routeOptions.filter((e) => e.id === med.route)
      )
    }
    if (!unit || unit.length === 0) {
      setValue(
        'unit',
        medicationFormOptions.filter(
          (e) => e.id === med.doseForm || e.id === med.unit
        )
      )
    }
    if (
      (!useInstruction || useInstruction.length === 0) &&
      med.useInstructions
    ) {
      setValue(
        'useInstructions',
        useInstructionOptions.filter((e) => e.id === med.useInstructions)
      )
    }
  }

  useEffect(() => {
    if (medicationData?.length > 0) {
      prefillForm(medicationData[0])
    }
  }, [medicationData])

  const onSubmit = (data: any) => {
    const basePayload: MedicationPayload = {
      medStatementSFId: !('name' in medication) ? medication.id : null,
      medRequestSFId: (medication as MedicationStatement)?.medicationRequest
        ?.id,
      medReqNDC: (medication as MedicationStatement)?.medicationRequest?.ndc,
      gpi14Code:
        (medication as MedicationStatement)?.medication?.gpi14Code ||
        (medication as Medication)!.gpi14Code,
      rxnormCode:
        (medication as MedicationStatement)?.medication?.rxNormCode ||
        (medication as Medication)!.rxNormCode,
      pmdSFId: (medication as MedicationStatement)?.medicationDosage?.id,
      patientSFId: sfPatientId!,
      name: (medication as Medication)?.name,
      pharmClaims: true,
      claimReversed: false,
      status: data.status?.[0].id,
      claimId: (medication as MedicationStatement)?.claimId,
      medicationDescription: data.medicationDescription,
      dose: data.dose,
      route: data.route?.[0].id,
      howOften: data.howOften?.[0].id,
      timesOfDay: data.timesOfDay?.map((e: any) => e.id)?.join(';'),
      useInstructions: data.useInstructions?.[0]?.id || null,
      patientInstruction: data.patientInstruction,
      medStmntNDC: (medication as MedicationStatement)?.medicationRequest?.ndc,
      medRequestClaimId: (medication as MedicationStatement)?.medicationRequest
        ?.claimId,
      medStatement: medication as MedicationStatement,
      unit: data.unit?.[0].id,
      lastModifiedByName: profile?.name || null,
      lastModifiedDate: new Date().toISOString(),
      comments: data.comments || null,
      encounterId: encounterId,
      syncWithPatient360: !!(
        (medication as MedicationStatement)?.medication?.athenaMedId ||
        (medication as Medication)?.athenaMedId
      ),
      customMedication:
        (medication as MedicationStatement)?.medication?.customMedication ||
        (medication as Medication)?.customMedication ||
        false,
      customMedicationId:
        (medication as MedicationStatement)?.medication?.customMedication ||
        (medication as Medication)?.customMedication
          ? (medication as MedicationStatement)?.medicationRequest
              ?.customMedicationId ||
            new Date().getTime() +
              ((medication as MedicationStatement)?.medication?.rxNormCode ||
                (medication as Medication)!.rxNormCode)
          : null,
    }

    const payload = buildMedicationPayload(basePayload, profile?.id || '')

    payloadRef.current = {
      ...(medication as MedicationStatement),
      medicationDescription: basePayload.medicationDescription,
      medication: {
        ...(medication as Medication),
        ...(medication as MedicationStatement)?.medication,
        customMedication: basePayload.customMedication || false,
      },
      medicationDosage: {
        ...(medication as MedicationStatement)?.medicationDosage,
        ...payload.medicationRequest.patientMedicationDosages?.[0],
        medicationDescription: basePayload.medicationDescription,
      },
      medicationRequest: {
        ...(medication as MedicationStatement)?.medicationRequest,
        ...payload.medicationRequest.medRequest,
      },
      ...payload.medicationRequest,
    } as MedicationStatement

    mutate(payload)
  }

  if (!medication) {
    return null
  }

  const name =
    'name' in medication ? medication?.name : medication.medication?.name

  const customMedication =
    'customMedication' in medication
      ? medication.customMedication
      : medication.medication?.customMedication

  const medicationInstructionText = `Take ${watch('dose') || '{dose}'} ${
    watch('unit')?.[0]?.name || '{unit}'
  } ${watch('route')?.[0]?.name || '{route}'} ${
    watch('howOften')?.[0]?.name || '{howOften}'
  }`

  return (
    <div
      className={cn([
        'flex flex-col border border-border-secondary rounded-md overflow-hidden',
        rest.className,
      ])}
    >
      <div className="flex py-2 px-4 gap-3 bg-site-background justify-between items-center">
        <h1 className="text-heading-md text-neutral-dark font-semibold truncate">
          {name}
        </h1>
        <Button variant="tertiary" className="w-8 h-8" onClick={onDismiss}>
          <FontAwesomeIcon
            icon={faTrash}
            className="w-3 h-3 text-neutral-secondary"
          />
        </Button>
      </div>
      <form
        className="flex flex-col p-4 h-[calc(100vh-170px)] overflow-y-auto"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-end items-center gap-4 mb-4">
          {isLoadingMedicationData && (
            <span className="self-start flex-1 flex gap-2 items-center">
              <Spinner className="w-3 h-3 fill-neutral-dark" />
              Preloading data, please wait...
            </span>
          )}

          <span className="text-neutral-dark">
            Last modified by:{' '}
            {(medication as MedicationStatement)?.medicationDosage
              ?.lastModifiedByName || 'N/A'}
          </span>
          <span className="text-neutral-dark">
            Last modified date:{' '}
            {(medication as MedicationStatement)?.medicationDosage
              ?.lastModifiedDate
              ? format(
                  new Date(
                    (medication as MedicationStatement)?.medicationDosage
                      ?.lastModifiedDate || ''
                  ),
                  'MM/dd/yyyy'
                )
              : 'N/A'}
          </span>
        </div>
        <div className="flex gap-4">
          <Input
            label="Dose &#42;"
            placeholder="Type here"
            {...register('dose')}
            errorMessage={errors.dose?.message as string}
            variant={errors.dose ? 'error' : 'default'}
          />
          <Controller
            name="unit"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="Unit &#42;"
                placeholder="Select"
                options={medicationFormOptions}
                selected={field.value}
                appendErrorDom
                errorMessage={errors.unit?.message as string}
                {...field}
              />
            )}
          />
          <Controller
            name="route"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="Route &#42;"
                placeholder="Select"
                options={routeOptions}
                selected={field.value}
                appendErrorDom
                errorMessage={errors.route?.message as string}
                {...field}
              />
            )}
          />
        </div>
        <hr className="border-border-secondary mb-4" />

        <Controller
          name="howOften"
          control={control}
          render={({ field }) => (
            <SelectBox
              label="How often &#42;"
              placeholder="Select"
              options={howOftenOptions}
              selected={field.value}
              appendErrorDom
              errorMessage={errors.howOften?.message as string}
              {...field}
            />
          )}
        />
        <Controller
          name="timesOfDay"
          control={control}
          render={({ field }) => (
            <SelectBox
              multiple
              selectAllEnabled={false}
              label="Times of day"
              placeholder="Select all apply"
              options={timesofDayOptions}
              selected={field.value}
              appendErrorDom={false}
              errorMessage={errors.timesOfDay?.message as string}
              {...field}
            />
          )}
        />
        <CardBanner
          variant="info"
          style="simple"
          containerClassName="my-4"
          description={medicationInstructionText}
        />
        <hr className="border-border-secondary mb-4" />
        <Controller
          name="useInstructions"
          control={control}
          render={({ field }) => (
            <SelectBox
              label="Use instructions"
              placeholder="Select instructions"
              options={[
                { name: '-- None --', id: '' },
                ...useInstructionOptions,
              ]}
              selected={field.value}
              appendErrorDom
              errorMessage={errors.useInstructions?.message as string}
              {...field}
            />
          )}
        />
        <Textarea
          id="patientInstruction"
          placeholder="Type here"
          label="Patient instruction"
          rows={3}
          className="mb-4"
          appendErrorDom={false}
          {...register('patientInstruction')}
        />
        {/* {customMedication && ( */}
        <Textarea
          id="medicationDescription"
          placeholder="Type here"
          label="Medication description"
          className="mb-4"
          appendErrorDom={false}
          rows={3}
          {...register('medicationDescription')}
        />
        {/* )} */}
        <Textarea
          id="comments"
          placeholder="Type here"
          label="Comments"
          rows={3}
          className="mb-4"
          appendErrorDom={false}
          {...register('comments')}
        />
        {'entryId' in medication && !!medication.entryId && (
          <>
            <hr className="border-border-secondary mb-4" />
            <h3 className="text-heading-md text-neutral-dark font-semibold mb-2">
              Athena Medication Details
            </h3>
            <Textarea
              id="sig"
              placeholder="Type here"
              label="SIG"
              rows={3}
              className="mb-4"
              appendErrorDom={false}
              {...register('sig')}
            />
          </>
        )}
        {/* <hr className="border-border-secondary mb-4" />
        <h3 className="text-heading-md text-neutral-dark font-semibold mb-2">
          Medication Statement Details
        </h3>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <SelectBox
              label="Status"
              placeholder="Select"
              options={statusOptions}
              selected={field.value}
              appendErrorDom
              errorMessage={errors.status?.message as string}
              {...field}
            />
          )}
        />*/}

        <div className="fixed p-4 bg-white shadow-sm w-full bottom-0 left-0 gap-2 flex mt-4">
          <Button
            variant="primary"
            className="w-24 max-w-[75px] min-w-[75px] h-8"
            type="submit"
            disabled={isPending}
          >
            {isPending && <Spinner className="w-4 h-4 absolute fill-white" />}
            <span className={isPending ? 'opacity-0' : 'opacity-100'}>
              Save
            </span>
          </Button>
          <Button
            variant="outline"
            className="w-24 h-8"
            disabled={isPending}
            onClick={onCancel}
          >
            Dismiss
          </Button>
        </div>
      </form>
    </div>
  )
}

export default MedicationForm

