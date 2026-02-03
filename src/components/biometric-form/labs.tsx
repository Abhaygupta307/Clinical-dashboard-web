import { biometricLabsForm, buildOptions } from '@/libs/utils'
import { LabResultCategories } from '@/statics/constants'
import { FC, useLayoutEffect, useRef, useState } from 'react'
import {
  Control,
  Controller,
  UseFormRegister,
  UseFormWatch,
} from 'react-hook-form'
import { ResponsiveTablist } from '../ui-v2/responsive-tablist'
import { Tabs } from '../ui-v2/tabs'
import BiometricFormControl from './form-control'
import SelectBox from '../ui/select-box'

interface BiometricLabsFormProps {
  register: UseFormRegister<any>
  control: Control<any, any>
  errors: any
  watch: UseFormWatch<any>
}

const BiometricLabsForm: FC<BiometricLabsFormProps> = ({
  register,
  control,
  // watch,
  errors,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState<number>(0)
  const [selectedCategory, setSelectedCategory] = useState<LabResultCategories>(
    LabResultCategories.Chemistry
  )

  useLayoutEffect(() => {
    setWidth(window.innerWidth)
    window.addEventListener('resize', () => setWidth(window.innerWidth))
    return () => {
      window.removeEventListener('resize', () => setWidth(window.innerWidth))
    }
  }, [])
  return (
    <div ref={drawerRef} className="bg-white rounded-md max-h-full">
      <div className="p-4">
        <Tabs value={selectedCategory}>
          <ResponsiveTablist
            id="biometric-labs-form-tabs"
            tabs={Object.values(LabResultCategories)}
            onSelectedTab={(tab) =>
              setSelectedCategory(tab as LabResultCategories)
            }
            layoutMarginLeft={width < 768 ? 0 : width - 768}
            variant="secondary"
            className="border-b border-b-slate"
          />
        </Tabs>
      </div>
      <div className="border-b border-ligth-slate " />
      <div className="pt-4 overflow-auto  max-h-[calc(100vh-230px-6rem+4px)]">
        {biometricLabsForm.map((field) => (
          <BiometricFormControl
            key={field.key}
            label={field.label}
            variant={errors.body?.[field.key] ? 'error' : 'default'}
            errorMessage={errors.body?.[field.key]?.message as string}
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
                        {...f}
                      />
                    )}
                  />
                </div>
              ) : null
            }
            type={selectedCategory == field.category ? 'text' : 'hidden'}
            textSuffix={field.unit?.trim()}
          />
        ))}
      </div>
    </div>
  )
}

export default BiometricLabsForm

