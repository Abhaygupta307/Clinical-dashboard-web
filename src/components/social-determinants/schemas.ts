import * as yup from 'yup'

export const addDeterminantSchema = yup.object().shape({
  determinantType: yup.string().required('Determinant type is required'),
  priority: yup.string().required('Priority is required'),
  reason: yup.string(),
})

export const addReferralSchema = yup.object().shape({
  communityBasedOrganization: yup
    .string()
    .required('Community based organization is required'),
})

