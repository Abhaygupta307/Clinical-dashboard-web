import { biometricLabsForm, buildOptions } from '@/libs/utils'
import { LabResultCategories } from '@/statics/constants'
import { FC, useLayoutEffect, useRef, useState } from 'react'
import {
  Control,
  Controller,
  UseFormRegister,
  UseFormWatch,
} from 'react-hook-form'
import SelectBox from '../ui/select-box'
import BiometricFormControl from '../biometric-form/form-control'
import { biometricResultsCompactViewFields } from '@/libs/biometric-fields'

interface BiometricLabsFormProps {
  register: UseFormRegister<any>
  control: Control<any, any>
  errors: any
  watch: UseFormWatch<any>
  isDisabled?: boolean
}

const EditLabsBiometric: FC<BiometricLabsFormProps> = ({
  register,
  control,
  // watch,
  errors,
  isDisabled = false,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState<number>(0)

  useLayoutEffect(() => {
    setWidth(window.innerWidth)
    window.addEventListener('resize', () => setWidth(window.innerWidth))
    return () => {
      window.removeEventListener('resize', () => setWidth(window.innerWidth))
    }
  }, [])
  return (
    <div ref={drawerRef} className="bg-white rounded-md max-h-full">
      <div className="border-b border-ligth-slate" />
      <div className="pt-4 overflow-auto">
        {biometricResultsCompactViewFields.map((field) => (
          <BiometricFormControl
            key={field.key}
            label={field.label}
            variant={errors.body?.[field.key] ? 'error' : 'default'}
            errorMessage={errors.body?.[field.key]?.message as string}
            disabled={isDisabled}
            {...register(`body.${field.key}`)}
            customInputField={
              field.type == 'select' ? (
                <div
                  className={
                    errors.body?.[field.key]?.message ? 'mb-4' : 'mb-7'
                  }
                >
                  <Controller
                    name={`body.${field.key}`}
                    control={control}
                    render={({ field: f }) => (
                      <SelectBox
                        key={field.key}
                        label={field.label}
                        placeholder="-- Select --"
                        options={buildOptions(field?.options || [])}
                        errorMessage={
                          errors.body?.[field.key]?.message as string
                        }
                        selected={f.value}
                        disabled={isDisabled}
                        {...f}
                      />
                    )}
                  />
                </div>
              ) : null
            }
            // type={selectedCategory == field.category ? 'text' : 'hidden'}
            textSuffix={field.unit?.trim()}
          />
        ))}
      </div>
    </div>
  )
}

export default EditLabsBiometric

