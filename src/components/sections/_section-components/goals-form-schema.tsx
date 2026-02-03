import { CareGoals } from '@/types/data'
import * as yup from 'yup'
export const careGoalsForm = (id?: string, careGoals?: CareGoals[]) => {
  const existPriority = new Set(
    careGoals
      ?.filter((goal) => goal.id !== id)
      .map((goal) => goal.clinicalPriority)
  )

  return yup.object().shape({
    Status: yup.mixed().required('This field is required'),
    TargetCompletionDate: yup
      .string()
      .when('Status', ([Status], schema) => {
        return Status?.[0]?.id === 'Delayed'
          ? schema
          : schema.required('This field is required')
      })
      .nullable(),
    Clinical_Priority__c: yup
      .number()
      .typeError('This field must be a number')
      .when('Status', ([Status], schema) => {
        return Status?.[0]?.id === 'Delayed'
          ? schema
          : schema.required('This field is required')
      })
      .nullable()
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
      .when('Status', ([Status], schema) => {
        return Status?.[0]?.id === 'Delayed'
          ? schema
          : schema.test(
              'no-hash',
              `The '#' character is not allowed in this field`,
              (value) => !value?.includes('#')
            )
      })
      .nullable(),
    Patient_Acceptance__c: yup.array().when('Status', ([Status], schema) => {
      return Status?.[0]?.id === 'Delayed'
        ? schema
        : schema
            .min(1, 'This field is required')
            .typeError('This field is required')
    }),
    Barriers__c: yup
      .string()
      .when('Status', ([Status], schema) => {
        return Status?.[0]?.id === 'Delayed'
          ? schema
          : schema.required('This field is required')
      })
      .nullable()
      .default(null),
  })
}

export const addCareGoalsForm = (careGoals?: CareGoals[]) => {
  const existCareGoals = new Set(
    careGoals?.map((goal) => goal.clinicalPriority)
  )

  return yup.object().shape({
    GoalDefinitionId: yup
      .string()
      .required('This field is required')
      .test('no-duplicate', 'Duplicate value clinical priority', (val: any) => {
        if (val && existCareGoals.has(val)) {
          return false
        }
        return true
      })
      .typeError('A valid date is required'),
    Patient__c: yup.string(),
    ParentRecordId: yup.string(),
  })
}

