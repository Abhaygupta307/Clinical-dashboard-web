import {
  cuffSizeOptions,
  locationOptions,
  positionOptions,
  unableToObtainBloodPressureOptions,
} from '@/statics/form-specs/biometric-vitals'
// @monogram/ui import removed
import { format } from 'date-fns'
import { FC, useEffect, useState } from 'react'
import {
  Control,
  Controller,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form'
import TimePicker from '../time-picker'
import { DatePicker } from '../ui/date-picker'
import { Input } from '../ui/input'
import SelectBox from '../ui/select-box'
import BiometricFormControl from '../biometric-form/form-control'

interface BiometricVitalsFormProps {
  register: UseFormRegister<any>
  control: Control<any, any>
  errors: any
  watch: UseFormWatch<any>
  setValue: UseFormSetValue<any>
  isDisabled?: boolean
}

const BiometricVitalsForm: FC<BiometricVitalsFormProps> = ({
  register,
  control,
  watch,
  errors,
  setValue,
  isDisabled = false,
}) => {
  const [bpDateTaken, setBpDateTaken] = useState<Date>()
  const [bpTimeTaken, setBpTimeTaken] = useState<string>()
  const isUnableToObtainBloodPressure = watch(
    'body.Unable_to_Obtain_Blood_Pressure__c'
  )

  const existingBPDateTime = watch('body.Date_Time_BP_Taken__c')

  useEffect(() => {
    if (existingBPDateTime) {
      const parsed = new Date(existingBPDateTime)
      if (!isNaN(parsed.getTime())) {
        setBpDateTaken(parsed)
        const hours = parsed.getHours().toString().padStart(2, '0')
        const minutes = parsed.getMinutes().toString().padStart(2, '0')
        setBpTimeTaken(`${hours}:${minutes}`)
      }
    }
  }, [existingBPDateTime])

  useEffect(() => {
    if (bpDateTaken && bpTimeTaken) {
      const timeoutId = setTimeout(() => {
        const newDateTime =
          format(bpDateTaken, 'yyyy-MM-dd') + 'T' + bpTimeTaken + ':00'
        setValue('body.Date_Time_BP_Taken__c', newDateTime)
      }, 300)

      return () => clearTimeout(timeoutId)
    }
  }, [bpDateTaken, bpTimeTaken, setValue])
  const painScaleOptions = Array.from({ length: 11 }, (_, i) => ({
    id: i.toString(),
    name: i.toString(),
  }))

  return (
    <div className="bg-white rounded-md max-h-full pt-4">
      <BiometricFormControl
        label="Blood Pressure (Systolic/Diastolic)"
        customInputField={
          <div className="flex gap-4 items-center">
            <Input
              label="Blood Pressure (Systolic)"
              variant={
                errors.body?.Blood_Pressure_Systolic__c ? 'error' : 'default'
              }
              errorMessage={
                errors.body?.Blood_Pressure_Systolic__c?.message as string
              }
              disabled={isDisabled}
              {...register('body.Blood_Pressure_Systolic__c')}
              placeholder="Systolic"
            />
            <Input
              label="Blood Pressure (Diastolic)"
              variant={
                errors.body?.Blood_Pressure_Diastolic__c ? 'error' : 'default'
              }
              errorMessage={
                errors.body?.Blood_Pressure_Diastolic__c?.message as string
              }
              disabled={isDisabled}
              {...register('body.Blood_Pressure_Diastolic__c')}
              placeholder="Diastolic"
            />
          </div>
        }
      />
      <BiometricFormControl
        label="Location"
        containerClassName={errors.body?.Location__c?.message ? 'mb-4' : 'mb-7'}
        customInputField={
          <Controller
            name="body.Location__c"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="Location"
                placeholder="-- Select Location --"
                options={locationOptions}
                errorMessage={errors.body?.Location__c?.message as string}
                selected={field.value}
                onChange={field.onChange}
                disabled={isDisabled}
              />
            )}
          />
        }
      />
      <BiometricFormControl
        label="Position"
        containerClassName={errors.body?.Position__c?.message ? 'mb-4' : 'mb-7'}
        customInputField={
          <Controller
            name="body.Position__c"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="Position"
                placeholder="-- Select Position --"
                options={positionOptions}
                errorMessage={errors.body?.Position__c?.message as string}
                selected={field.value}
                onChange={field.onChange}
                disabled={isDisabled}
              />
            )}
          />
        }
      />
      <BiometricFormControl
        label="Cuff Size"
        containerClassName={
          errors.body?.Cuff_Size__c?.message ? 'mb-4' : 'mb-7'
        }
        customInputField={
          <Controller
            name="body.Cuff_Size__c"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="Cuff Size"
                placeholder="-- Select Cuff Size --"
                options={cuffSizeOptions}
                errorMessage={errors.body?.Cuff_Size__c?.message as string}
                selected={field.value}
                onChange={field.onChange}
                disabled={isDisabled}
              />
            )}
          />
        }
      />

      <BiometricFormControl
        label="BP Obtained Date/Time"
        containerClassName={
          errors.body?.Date_Time_BP_Taken__c?.message ? 'mb-4' : 'mb-7'
        }
        customInputField={
          <div className="flex gap-4">
            <Controller
              name="body.Date_Time_BP_Taken__c"
              control={control}
              render={({ field }) => (
                <>
                  <DatePicker
                    label="BP Obtained Date"
                    onDateSelected={setBpDateTaken}
                    selected={bpDateTaken}
                    maxDate={new Date()}
                    disabled={isDisabled}
                  />

                  <TimePicker
                    key={`time-${bpTimeTaken}`}
                    label="BP Obtained Time"
                    onTimeChange={(time) => {
                      if (!isDisabled) {
                        setBpTimeTaken(time)
                      }
                    }}
                    defaultValue={bpTimeTaken}
                    disabled={isDisabled}
                  />
                </>
              )}
            />
          </div>
        }
      />
      <BiometricFormControl
        label="Pulse"
        variant={errors.body?.Pulse__c ? 'error' : 'default'}
        errorMessage={errors.body?.Pulse__c?.message as string}
        disabled={isDisabled}
        {...register('body.Pulse__c')}
      />
      <BiometricFormControl
        label="Temperature (Fahrenheit)"
        disabled={isDisabled}
        {...register('body.Temperature_Fahrenheit__c')}
        variant={errors.body?.Temperature_Fahrenheit__c ? 'error' : 'default'}
        errorMessage={errors.body?.Temperature_Fahrenheit__c?.message as string}
      />
      <BiometricFormControl
        label="O2 Sat (%)"
        disabled={isDisabled}
        {...register('body.O2_Sat__c')}
        variant={errors.body?.O2_Sat__c ? 'error' : 'default'}
        errorMessage={errors.body?.O2_Sat__c?.message as string}
      />
      <BiometricFormControl
        label="Respiratory Rate"
        variant={errors.body?.Respiratory_Rate__c ? 'error' : 'default'}
        errorMessage={errors.body?.Respiratory_Rate__c?.message as string}
        disabled={isDisabled}
        {...register('body.Respiratory_Rate__c')}
      />

      <BiometricFormControl
        label="Height (feet - inches)"
        customInputField={
          <div className="flex gap-4 items-center">
            <Input
              label="Height (feet)"
              variant={errors.body?.Height_Feet__c ? 'error' : 'default'}
              errorMessage={errors.body?.Height_Feet__c?.message as string}
              disabled={isDisabled}
              {...register('body.Height_Feet__c')}
              placeholder="feet"
            />
            <Input
              label="Height (inches)"
              variant={errors.body?.Height_Inches__c ? 'error' : 'default'}
              errorMessage={errors.body?.Height_Inches__c?.message as string}
              disabled={isDisabled}
              {...register('body.Height_Inches__c')}
              placeholder="inches"
            />
          </div>
        }
      />

      <BiometricFormControl
        label="Weight"
        disabled={isDisabled}
        {...register('body.Weight__c')}
        variant={errors.body?.Weight__c ? 'error' : 'default'}
        errorMessage={errors.body?.Weight__c?.message as string}
      />

      <BiometricFormControl
        label="Pain Scale (0-10)"
        containerClassName={
          errors.body?.Pain_Scale_Assessment_1_10__c?.message ? 'mb-4' : 'mb-7'
        }
        customInputField={
          <Controller
            name="body.Pain_Scale_Assessment_1_10__c"
            control={control}
            render={({ field }) => (
              <Select
                label="Pain Scale (0-10)"
                placeholder="-- Select Pain Scale (0-10) --"
                options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({
                  id: i.toString(),
                  name: i.toString(),
                }))}
                defaultSelected={field.value}
                disabled={isDisabled}
                {...field}
              />
            )}
          />
        }
      />
      <BiometricFormControl
        label="Unable to Obtain Blood Pressure"
        containerClassName="mb-7"
        customInputField={
          <Controller
            name="body.Unable_to_Obtain_Blood_Pressure__c"
            control={control}
            render={({ field }) => (
              <Checkbox
                {...field}
                label="Unable to Obtain Blood Pressure"
                checked={Boolean(field.value)}
                onCheckedChange={(val) => {
                  if (!isDisabled) {
                    field.onChange(val === true)
                  }
                }}
                disabled={isDisabled}
              />
            )}
          />
        }
      />
      {isUnableToObtainBloodPressure && (
        <>
          <BiometricFormControl
            label="Reason Unable to Obtain Blood Pressure"
            containerClassName={
              errors.body?.Reason_Unable_to_Obtain_Blood_Pressure__c?.message
                ? 'mb-4'
                : 'mb-7'
            }
            customInputField={
              <Controller
                name="body.Reason_Unable_to_Obtain_Blood_Pressure__c"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Reason Unable to Obtain Blood Pressure"
                    placeholder="-- Select Reason --"
                    options={unableToObtainBloodPressureOptions}
                    defaultSelected={field.value}
                    onChange={field.onChange}
                    disabled={isDisabled}
                  />
                )}
              />
            }
          />
        </>
      )}
    </div>
  )
}

export default BiometricVitalsForm

