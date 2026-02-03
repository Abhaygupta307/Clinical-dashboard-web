import { CareGoals } from '@/types/data'
import * as yup from 'yup'
export const careGoalsForm = (id?: string, careGoals?: CareGoals[]) => {
  const existPriority = new Set(
    careGoals
      ?.filter((goal) => goal.id !== id)
      .map((goal) => goal.clinicalPriority)
  )

  return yup.object().shape({
    TargetCompletionDate: yup
      .string()
      .required('This field is required')
      .typeError('A valid date is required'),
    Clinical_Priority__c: yup
      .number()
      .typeError('This field must be a number')
      .required('This field is required')
      .default(null)
      .min(1, 'This field must be in 1 to 99 range')
      .max(99, 'This field must be in 1 to 99 range')
      .test('no-duplicate', 'Duplicate value clinical priority', (val: any) => {
        if (val && existPriority.has(val)) {
          return false
        }
        return true
      })
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Expected_Outcome__c: yup
      .string()
      .test(
        'no-hash',
        `The '#' character is not allowed in this field`,
        (value) => !value?.includes('#')
      )
      .nullable(),
    Patient_Acceptance__c: yup
      .array()
      .min(1, 'This field is required')
      .typeError('This field is required'),
    Barriers__c: yup.string().required('This field is required').default(null),
  })
}
