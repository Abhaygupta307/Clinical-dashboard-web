import { UseMutationOptions, useMutation } from '@tanstack/react-query'

export type CreateOrUpdateSocialDeterminantVariables = {
  id?: string
  careBarrierTypeId: string
  priority: string
  sdohLevel?: string
  reason?: string
  patientId: string | null
  need?: string
  dateOfReferral?: string
  name?: string
  pendingStatusReason?: string
  referralNotes?: string
  referralStatus?: string
}

export async function createOrUpdateSocialDeterminant(
  payload: CreateOrUpdateSocialDeterminantVariables,
  signal?: AbortSignal
) {
  let url = payload.id
    ? '/api/social-determinants-health/update'
    : '/api/social-determinants-health'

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
    throw new Error('Invalid response format for social determinants')
  }

  return data as MutationResponse
}

type MutationResponse = {
  id: string
  success: boolean
  error: Array<string>
}

export const useCreateOrUpdateSocialDeterminantMutation = (
  options: UseMutationOptions<
    MutationResponse,
    null,
    CreateOrUpdateSocialDeterminantVariables
  > = {}
) => {
  return useMutation<
    MutationResponse,
    null,
    CreateOrUpdateSocialDeterminantVariables
  >({
    mutationFn: (payload: CreateOrUpdateSocialDeterminantVariables) =>
      createOrUpdateSocialDeterminant(payload),
    ...options,
  })
}
