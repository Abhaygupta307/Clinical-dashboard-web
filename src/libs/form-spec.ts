import { BiometricData, VitalsBiometricData } from '@/types/data'
import * as yup from 'yup'
const patternOneDigisAfterComma = /^\d+(\.\d{0,1})?$/
const patternTwoDigisAfterComma = /^\d+(\.\d{0,2})?$/
const patternThreeDigisAfterComma = /^\d+(\.\d{0,3})?$/

type FormDefinition = {
  label: string
  key: keyof BiometricData['values'] | keyof VitalsBiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
}[]
export const generateFormSpec = (form: FormDefinition) => {
  const schema: any = {}
  form.forEach((field) => {
    let yupField
    if (field.type === 'number') {
      if (field.decimal && field.decimal > 0) {
        yupField = yup
          .number()
          .typeError('This field must be a number')
          .nullable()
          .transform((_, val) =>
            !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
          )
          .test(
            'is-decimal',
            `The amount should be a decimal with maximum ${field.decimal} decimal digit`,
            (val: any) => {
              if (val != undefined) {
                if (field.decimal === 1)
                  return patternOneDigisAfterComma.test(val)
                if (field.decimal === 2)
                  return patternTwoDigisAfterComma.test(val)
                if (field.decimal === 3)
                  return patternThreeDigisAfterComma.test(val)
              }
              return true
            }
          )
      } else {
        yupField = yup
          .number()
          .typeError('This field must be a number')
          .nullable()
          .integer('This field should be an integer')
          .transform((_, val) =>
            !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
          )
      }
    } else if (field.type === 'text') {
      yupField = yup.string().nullable().default(null)
    } else {
      yupField = yup.mixed().nullable()
    }
    if (field.validation) {
      const validation = { ...field.validation }
      if (validation.required) {
        yupField = yupField.required('This field is required')
      }
      if (validation.min && !(yupField instanceof yup.MixedSchema)) {
        yupField = yupField.min(
          validation.min,
          field.type === 'number'
            ? `This field must be in ${validation.min} to ${validation.max} range`
            : `This field must be at least ${validation.min} characters long`
        )
      }
      if (validation.max && !(yupField instanceof yup.MixedSchema)) {
        yupField = yupField.max(
          validation.max,
          field.type === 'number'
            ? `This field must be in ${validation.min} to ${validation.max} range`
            : `This field must be at most ${validation.max} characters long`
        )
      }
    }

    schema[field.key] = yupField
  })

  return yup.object().shape(schema).required()
}
