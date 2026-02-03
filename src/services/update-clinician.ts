import { UseMutationOptions, useMutation } from '@tanstack/react-query'

export type UpdateClinicianWorkingAs = {
  role: string
  appointmentId: string
}

export async function updateClinicianWorkingAs(
  payload: UpdateClinicianWorkingAs,
  signal?: AbortSignal
) {
  let url = '/api/update-clinician'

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
    throw new Error('Invalid response format for update clinician working as')
  }

  return data as MutationResponse
}

type MutationResponse = {
  save: boolean
  error: Array<string>
}

export const useUpdateClinicianWorkingAsMutation = (
  options: UseMutationOptions<
    MutationResponse,
    null,
    UpdateClinicianWorkingAs
  > = {}
) => {
  return useMutation<MutationResponse, null, UpdateClinicianWorkingAs>({
    mutationFn: (payload: UpdateClinicianWorkingAs) =>
      updateClinicianWorkingAs(payload),
    ...options,
  })
}
