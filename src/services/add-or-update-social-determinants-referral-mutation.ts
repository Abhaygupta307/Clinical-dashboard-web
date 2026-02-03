import { UseMutationOptions, useMutation } from '@tanstack/react-query'

export type CreateOrUpdateSocialDeterminantsReferralPayload = {
  id?: string
  // name: string
  cbo?: string
  organizationAddressAndContactInfo?: string
  otherOrganizationAddressInfo?: string
  dateOfReferral?: string
  parentCareBarrierId: string
  patientId: string
  referralOutcome?: string
  referralNotes?: string
  dueDate?: string
}

export async function createOrUpdateSocialDeterminantsReferral(
  payload: CreateOrUpdateSocialDeterminantsReferralPayload,
  signal?: AbortSignal
) {
  let url = payload.id
    ? '/api/social-determinants-health/update-referral'
    : '/api/social-determinants-health/add-referral'

  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  })

  const data = await response.json()

  if (!response.ok) {
    throw data
  }

  if (!data) {
    throw new Error('Invalid response format for social determinants referral')
  }

  return data as MutationResponse
}

type MutationResponse = {
  id: string
  success: boolean
  error: Array<string>
}

export const useCreateOrUpdateSocialDeterminantsReferralMutation = (
  options: UseMutationOptions<
    MutationResponse,
    null,
    CreateOrUpdateSocialDeterminantsReferralPayload
  > = {}
) => {
  return useMutation<
    MutationResponse,
    null,
    CreateOrUpdateSocialDeterminantsReferralPayload
  >({
    mutationFn: (payload: CreateOrUpdateSocialDeterminantsReferralPayload) =>
      createOrUpdateSocialDeterminantsReferral(payload),
    ...options,
  })
}
