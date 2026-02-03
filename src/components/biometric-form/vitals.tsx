import {
  bpObtainedOptions,
  cuffSizeOptions,
  locationOptions,
  otherBpDetailOptions,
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
import BiometricFormControl from './form-control'

interface BiometricVitalsFormProps {
  register: UseFormRegister<any>
  control: Control<any, any>
  errors: any
  watch: UseFormWatch<any>
  setValue: UseFormSetValue<any>
}

const BiometricVitalsForm: FC<BiometricVitalsFormProps> = ({
  register,
  control,
  watch,
  errors,
  setValue,
}) => {
  const [bpDateTaken, setBpDateTaken] = useState<Date>()
  const [bpTimeTaken, setBpTimeTaken] = useState<string>()
  const isUnableToObtainBloodPressure = watch(
    'body.Unable_to_Obtain_Blood_Pressure__c'
  )
  // const bmi =
  //   (Number(watch('body.Weight__c')) /
  //     (Number(watch('body.Height_Feet__c')) * 12 +
  //       Number(watch('body.Height_Inches__c'))) **
  //       2) *
  //   703

  useEffect(() => {
    if (bpDateTaken && bpTimeTaken) {
      setValue(
        'body.Date_Time_BP_Taken__c',
        format(bpDateTaken, 'yyyy-MM-dd') + 'T' + bpTimeTaken + ':00'
      )
    }
  }, [bpDateTaken, bpTimeTaken])

  return (
    <div className="bg-white rounded-md max-h-full pt-4">
      <BiometricFormControl
        label="Blood Pressure (systolic/diastolic)"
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
              readOnly={isUnableToObtainBloodPressure}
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
              readOnly={isUnableToObtainBloodPressure}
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
                {...field}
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
                {...field}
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
                {...field}
              />
            )}
          />
        }
      />
      <BiometricFormControl
        label="BP Obtained"
        containerClassName={
          errors.body?.BP_Obtained__c?.message ? 'mb-4' : 'mb-7'
        }
        customInputField={
          <Controller
            name="body.BP_Obtained__c"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="BP Obtained"
                placeholder="-- Select --"
                options={bpObtainedOptions}
                selected={field.value}
                {...field}
              />
            )}
          />
        }
      />
      <BiometricFormControl
        label="BP Obtained Date/Time"
        containerClassName={errors.body?.Date__c?.message ? 'mb-4' : 'mb-7'}
        customInputField={
          <div className="flex gap-4">
            <DatePicker
              label="BP Obtained Date"
              errorMessage={errors.Date__c?.message as string}
              onDateSelected={(date) => {
                setBpDateTaken(date)
              }}
              selected={bpDateTaken}
              maxDate={new Date()}
            />
            <TimePicker
              label="BP Obtained Time"
              onTimeChange={setBpTimeTaken}
            />
          </div>
        }
      />
      <BiometricFormControl
        label="Other BP Details"
        containerClassName={
          errors.body?.Other_BP_Details__c?.message ? 'mb-4' : 'mb-7'
        }
        customInputField={
          <Controller
            name="body.Other_BP_Details__c"
            control={control}
            render={({ field }) => (
              <SelectBox
                label="Other BP Details"
                placeholder="-- Select --"
                options={otherBpDetailOptions}
                selected={field.value}
                {...field}
              />
            )}
          />
        }
      />

      <BiometricFormControl
        label="Pulse"
        variant={errors.body?.Pulse__c ? 'error' : 'default'}
        errorMessage={errors.body?.Pulse__c?.message as string}
        {...register('body.Pulse__c')}
      />
      <BiometricFormControl
        label="Temperature (Fahrenheit)"
        {...register('body.Temperature_Fahrenheit__c')}
        variant={errors.body?.Temperature_Fahrenheit__c ? 'error' : 'default'}
        errorMessage={errors.body?.Temperature_Fahrenheit__c?.message as string}
      />
      <BiometricFormControl
        label="O2 Sat (%)"
        {...register('body.O2_Sat__c')}
        variant={errors.body?.O2_Sat__c ? 'error' : 'default'}
        errorMessage={errors.body?.O2_Sat__c?.message as string}
      />
      {/* <BiometricFormControl label="Height (Inches)" {...register('body.Height_Feet__c')} /> */}
      <BiometricFormControl
        label="Respiratory Rate"
        variant={errors.body?.Respiratory_Rate__c ? 'error' : 'default'}
        errorMessage={errors.body?.Respiratory_Rate__c?.message as string}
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
              {...register('body.Height_Feet__c')}
              placeholder="feet"
            />
            <Input
              label="Height (inches)"
              variant={errors.body?.Height_Inches__c ? 'error' : 'default'}
              errorMessage={errors.body?.Height_Inches__c?.message as string}
              {...register('body.Height_Inches__c')}
              placeholder="inches"
            />
          </div>
        }
      />
      <BiometricFormControl
        label="Weight"
        {...register('body.Weight__c')}
        variant={errors.body?.Weight__c ? 'error' : 'default'}
        errorMessage={errors.body?.Weight__c?.message as string}
      />
      {/* <BiometricFormControl
        label="Body Mass Index (BMI)"
        customInputField={
          <span className="text-md flex gap-4 mb-6">
            <label className="text-warm-grey">Body Mass Index (BMI)</label>
            {isNaN(bmi) || bmi == Infinity ? '-' : bmi.toFixed(1)}
          </span>
        }
      /> */}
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
              <SelectBox
                label="Pain Scale (0-10)"
                placeholder="-- Select --"
                options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({
                  id: i.toString(),
                  name: i.toString(),
                }))}
                selected={field.value}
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
                defaultChecked={false}
                onCheckedChange={field.onChange}
                errorMessage={
                  errors.body?.Unable_to_Obtain_Blood_Pressure__c
                    ?.message as string
                }
                variant={
                  errors.body?.Unable_to_Obtain_Blood_Pressure__c
                    ? 'error'
                    : 'default'
                }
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
                  <SelectBox
                    label="Reason Unable to Obtain Blood Pressure"
                    placeholder="-- Select Reason --"
                    options={unableToObtainBloodPressureOptions}
                    errorMessage={
                      errors.body?.Reason_Unable_to_Obtain_Blood_Pressure__c
                        ?.message as string
                    }
                    selected={field.value}
                    {...field}
                  />
                )}
              />
            }
          />
          <BiometricFormControl
            variant={
              errors.body?.Other_Reason_Unable_to_Obtain_BP__c
                ? 'error'
                : 'default'
            }
            errorMessage={
              errors.body?.Other_Reason_Unable_to_Obtain_BP__c
                ?.message as string
            }
            {...register('body.Other_Reason_Unable_to_Obtain_BP__c')}
            label="Other reason"
          />
        </>
      )}

      {/* <Button type="submit" variant="primary" className="relative">
        Save biometric (vitals)
      </Button> */}
    </div>
  )
}

export default BiometricVitalsForm

