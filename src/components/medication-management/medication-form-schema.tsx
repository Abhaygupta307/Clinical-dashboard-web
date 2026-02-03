import { CareGoals } from '@/types/data'
import * as yup from 'yup'
const patternTwoDigisAfterComma = /^\d+(\.\d{0,2})?$/
export const medicationForm = (id?: string, careGoals?: CareGoals[]) => {
  const existPriority = new Set(
    careGoals
      ?.filter((goal) => goal.id !== id)
      .map((goal) => goal.clinicalPriority)
  )

  return yup.object().shape({
    dose: yup
      .number()
      .typeError('This field must be a number')
      .required('This field is required!')
      .default(null)
      .test('is-decimal', `Only 2 decimal digits at most`, (val: any) => {
        if (val != undefined) {
          return patternTwoDigisAfterComma.test(val)
        }
        return true
      })
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    howOften: yup
      .mixed()
      .required('This field is required!')
      .test('required', `This field is required!`, (val: any) => {
        if (!val || val.length === 0) {
          return false
        }
        return true
      })
      .default(null),
    route: yup
      .mixed()
      .required('This field is required!')
      .test('required', `This field is required!`, (val: any) => {
        if (!val || val.length === 0) {
          return false
        }
        return true
      })
      .default(null),
    unit: yup
      .mixed()
      .required('This field is required!')
      .test('required', `This field is required!`, (val: any) => {
        if (!val || val.length === 0) {
          return false
        }
        return true
      })
      .default(null),
    useInstructions: yup.mixed().nullable().default(null),
    timesOfDay: yup.mixed().default(null), //.required('This field is required!'),
    status: yup.mixed().required('This field is required!').default(null),
    patientInstruction: yup.string().nullable().default(null),
    comments: yup.string().nullable().default(null),
  })
}

