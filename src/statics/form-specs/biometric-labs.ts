import { generateFormSpec } from '@/libs/form-spec'
import { biometricLabsForm } from '@/libs/utils'
import * as yup from 'yup'
const patternOneDigisAfterComma = /^\d+(\.\d{0,1})?$/
const patternTwoDigisAfterComma = /^\d+(\.\d{0,2})?$/
export const biometricLabsSchema = yup
  .object({
    Glucose__c: yup
      .number()
      .typeError('This field must be a number')
      .integer('This field should be an integer')
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      )
      .min(0, 'This field must be in 0 to 2000 range')
      .max(2000, 'This field must be in 0 to 2000 range')
      .nullable(),
    Creatinine__c: yup
      .number()
      .typeError('This field must be a number')
      .min(0.1, 'This field must be in 0.10 to 80.00 range')
      .max(80.0, 'This field must be in 0.10 to 80.00 range')
      .test(
        'is-decimal',
        'The amount should be a decimal with maximum two decimal digits',
        (val: any) => {
          if (val != undefined) {
            return patternTwoDigisAfterComma.test(val)
          }
          return true
        }
      )
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    eGFR__c: yup
      .number()
      .typeError('This field must be a number')
      .min(0, 'This field must be in 0 to 100 range')
      .max(100, 'This field must be in 0 to 100 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0'
          ? null
          : isNaN(Number(val))
            ? val
            : Number(Number(val))
      ),
    Potassium__c: yup
      .number()
      .typeError('This field must be a number')
      .min(0, 'This field must be in 0.0 to 10.0 range')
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
      .max(10.0, 'This field must be in 0.0 to 10.0 range')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Bicarbonate__c: yup
      .number()
      .typeError('This field must be a number')
      .max(75, 'This field must be in 0 to 75 range')
      .min(0, 'This field must be in 0 to 75 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Albumin_Serum__c: yup
      .number()
      .typeError('This field must be a number')
      .max(20.0, 'This field must be in 0.5 to 20.0 range')
      .min(0.5, 'This field must be in 0.5 to 20.0 range')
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
    Vitamin_D3__c: yup
      .number()
      .typeError('This field must be a number')
      .max(999, 'This field must be in 1 to 999 range')
      .min(1, 'This field must be in 1 to 999 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    White_Blood_Cell_Count__c: yup
      .number()
      .typeError('This field must be a number')
      .max(99.0, 'This field must be in 0.0 to 99.0 range')
      .min(0.0, 'This field must be in 0.0 to 99.0 range')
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
    Hemoglobin_Hgb__c: yup
      .number()
      .typeError('This field must be a number')
      .max(30, 'This field must be in 0 to 30 range')
      .min(0, 'This field must be in 0 to 30 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    LDL__c: yup
      .number()
      .typeError('This field must be a number')
      .max(1500, 'This field must be in 0 to 1500 range')
      .min(0, 'This field must be in 0 to 1500 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Triglycerides_TG__c: yup
      .number()
      .typeError('This field must be a number')
      .max(15000, 'This field must be in 0 to 15,000 range')
      .min(0, 'This field must be in 0 to 15,000 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Parathyroid_Hormone__c: yup
      .number()
      .typeError('This field must be a number')
      .max(3000, 'This field must be in 1 to 3000 range')
      .min(1, 'This field must be in 1 to 3000 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Albumin_Creatinine_Ratio_Urine__c: yup
      .number()
      .typeError('This field must be a number')
      .max(10000, 'This field must be in 0 to 10,000 range')
      .min(0, 'This field must be in 0 to 10,000 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    HbA1c__c: yup
      .number()
      .typeError('This field must be a number')
      .max(20, 'This field must be in 0 to 20 range')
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
      .min(0, 'This field must be in 0 to 20 range')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Parathyrin__c: yup
      .number()
      .typeError('This field must be a number')
      .integer('This field should be an integer')
      .max(3000, 'This field must be in 1 to 3000 range')
      .min(1, 'This field must be in 1 to 3000 range')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Iron__c: yup
      .number()
      .typeError('This field must be a number')
      .max(3000, 'This field must be in 1 to 3000 range')
      .min(1, 'This field must be in 1 to 3000 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Ferritin__c: yup
      .number()
      .typeError('This field must be a number')
      .max(3000, 'This field must be in 1 to 3000 range')
      .min(1, 'This field must be in 1 to 3000 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
    Total_Iron_binding_capacity_TIBC__c: yup
      .number()
      .typeError('This field must be a number')
      .max(3000, 'This field must be in 1 to 3000 range')
      .min(1, 'This field must be in 1 to 3000 range')
      .integer('This field should be an integer')
      .nullable()
      .transform((_, val) =>
        !val && val !== '0' ? null : isNaN(Number(val)) ? val : Number(val)
      ),
  })
  .required()

export const biometricLabsScheme = generateFormSpec(biometricLabsForm)
