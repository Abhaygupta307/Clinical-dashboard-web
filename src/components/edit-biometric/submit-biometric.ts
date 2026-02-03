import { biometricLabsScheme } from '@/statics/form-specs/biometric-labs'
import * as yup from 'yup'
const patternOneDigisAfterComma = /^\d+(\.\d{0,1})?$/

export type SubmitForm = {
  body: any
  [key: string]: any
}
export const submitBiometricScheme = (formType: 'result' | 'vitals') =>
  yup
    .object({
      body:
        formType === 'result'
          ? yup.lazy(() => biometricLabsScheme)
          : yup.lazy(() => biometricVitalSchema),
    })
    .required()

const biometricVitalSchema = yup
  .object()
  .shape(
    {
      //   Unable_to_Obtain_Blood_Pressure__c: yup.boolean(),
      //   Reason_Unable_to_Obtain_Blood_Pressure__c: yup
      //     .mixed()
      //     .when('Unable_to_Obtain_Blood_Pressure__c', {
      //       is: true,
      //       then: () => yup.mixed().required('This field is required'),
      //     }),
      Cuff_Size__c: yup.mixed(),
      Location__c: yup.mixed(),
      Position__c: yup.mixed(),
      Blood_Pressure_Diastolic__c: yup
        .string()
        .when('Unable_to_Obtain_Blood_Pressure__c', {
          is: (value: any) => !value,
          then: () =>
            yup
              .number()
              .typeError('This field must be a number')
              .nullable()
              .integer('This field should be an integer')
              .transform((_, val) =>
                !val && val !== '0'
                  ? null
                  : isNaN(Number(val))
                  ? val
                  : Number(val)
              ),
        })
        .when('Blood_Pressure_Systolic__c', {
          is: (value: any) => !!value,
          then: () =>
            yup
              .number()
              .typeError('This field must be a number')
              .nullable()
              .integer('This field should be an integer')
              .transform((_, val) =>
                !val && val !== '0'
                  ? null
                  : isNaN(Number(val))
                  ? val
                  : Number(val)
              )
              .required('This field is required'),
          otherwise: () =>
            yup
              .number()
              .typeError('This field must be a number')
              .nullable()
              .integer('This field should be an integer')
              .transform((_, val) =>
                !val && val !== '0'
                  ? null
                  : isNaN(Number(val))
                  ? val
                  : Number(val)
              ),
        }),

      Blood_Pressure_Systolic__c: yup
        .number()
        .when('Unable_to_Obtain_Blood_Pressure__c', {
          is: (value: any) => !value,
          then: () =>
            yup
              .number()
              .typeError('This field must be a number')
              .nullable()
              .integer('This field should be an integer')
              .transform((_, val) =>
                !val && val !== '0'
                  ? null
                  : isNaN(Number(val))
                  ? val
                  : Number(val)
              ),
        })
        .when('Blood_Pressure_Diastolic__c', {
          is: (value: any) => !!value,
          then: () =>
            yup
              .number()
              .typeError('This field must be a number')
              .nullable()
              .integer('This field should be an integer')
              .transform((_, val) =>
                !val && val !== '0'
                  ? null
                  : isNaN(Number(val))
                  ? val
                  : Number(val)
              )
              .required('This field is required'),
          otherwise: () =>
            yup
              .number()
              .typeError('This field must be a number')
              .nullable()
              .integer('This field should be an integer')
              .transform((_, val) =>
                !val && val !== '0'
                  ? null
                  : isNaN(Number(val))
                  ? val
                  : Number(val)
              ),
        }),
      Height_Feet__c: yup
        .number()
        .typeError('This field must be a number')
        .max(8, 'This field must be in 0 to 8 range')
        .min(0, 'This field must be in 0 to 8 range')
        .integer('This field should be an integer')
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      Height_Inches__c: yup
        .number()
        .typeError('This field must be a number')
        .max(11, 'This field must be in 0 to 11 range')
        .min(0, 'This field must be in 0 to 11 range')
        .integer('This field should be an integer')
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      Weight__c: yup
        .number()
        .typeError('This field must be a number')
        .max(999, 'This field must be in 40 to 999 range')
        .min(40, 'This field must be in 40 to 999 range')
        .test(
          'is-decimal',
          'The amount should be a decimal with maximum one decimal digit',
          (val: any) => {
            if (val != undefined) {
              return patternOneDigisAfterComma.test(val)
            }
            return true
          }
        )
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      BMI__c: yup
        .number()
        .typeError('This field must be a number')
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      Date_Time_BP_Taken__c: yup
        .string()
        .nullable()
        .transform((_, val) => (!val ? null : val)),
      BP_Obtained__c: yup.mixed().nullable(), //.transform((_, val) => (val.length == 0 ? null : val)),
      Other_BP_Details__c: yup.mixed().nullable(), //.transform((_, val) => (val.length == 0 ? null : val)),
      Pulse__c: yup
        .number()
        .typeError('This field must be a number')
        .max(300, 'This field must be in 1 to 300 range')
        .min(1, 'This field must be in 1 to 300 range')
        .integer('This field should be an integer')
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      O2_Sat__c: yup
        .number()
        .typeError('This field must be a number')
        .max(100, 'This field must be in 0 to 100 range')
        .min(0, 'This field must be in 0 to 100 range')
        .integer('This field should be an integer')
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      Temperature__c: yup
        .number()
        .typeError('This field must be a number')
        .nullable()
        .test(
          'is-decimal',
          'The amount should be a decimal with maximum one decimal digit',
          (val: any) => {
            if (val != undefined) {
              return patternOneDigisAfterComma.test(val)
            }
            return true
          }
        )
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      Respiratory_Rate__c: yup
        .number()
        .typeError('This field must be a number')
        .max(99, 'This field must be in 0 to 99 range')
        .min(0, 'This field must be in 0 to 99 range')
        .integer('This field should be an integer')
        .nullable()
        .transform((_, val) =>
          !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
        ),
      Pain_Scale_Assessment_1_10__c: yup
        .mixed()
        .typeError('This field must be a number')
        .nullable(),
      // .transform((_, val) => (val.length == 0 ? null : val)),
    },
    [['Blood_Pressure_Diastolic__c', 'Blood_Pressure_Systolic__c']]
  )
  .required()

