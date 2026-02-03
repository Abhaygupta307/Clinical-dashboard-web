import * as yup from 'yup'
import { biometricVitalSchema } from './biometric-vitals'
import { biometricLabsSchema, biometricLabsScheme } from './biometric-labs'

export type SubmitForm = {
  Patient__c: string
  Biometrics_Source__c: any
  RecordTypeId: string
  Date__c: string
  body: any
}
export const submitBiometricScheme = (formType: 'result' | 'vitals') =>
  yup
    .object({
      RecordTypeId: yup.string().required(),
      Patient__c: yup.string().required(),
      Biometrics_Source__c: yup.mixed().required('This field is required'),
      Date__c: yup.string().required('This field is required'),
      body:
        formType === 'result'
          ? yup.lazy(() => biometricLabsScheme)
          : yup.lazy(() => biometricVitalSchema),
    })
    .required()
