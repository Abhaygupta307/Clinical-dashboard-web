import { useQuery } from '@tanstack/react-query'
import { workplanChecklistQueryKeys } from './keys'
import { UseQueryOptions } from './types'

type Variables = {
  patientId?: string | null
}

export async function getPatientNextFollowUp(
  { patientId }: Variables,
  signal?: AbortSignal
) {
  if (!patientId) {
    throw new Error('patientId is required')
  }

  let url = '/api/patient-next-followup?patientId=' + patientId

  const response = await fetch(url, {
    signal,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      `Failed to fetch workplan checklist for patient id ${patientId}`
    )
  }

  return data as { lastDueDate: string }
}

type QueryData = Awaited<ReturnType<typeof getPatientNextFollowUp>>

export const useGetPatientNextFollowUpQuery = <TData = QueryData>(
  { patientId }: Variables,
  { enabled = true, ...options }: UseQueryOptions<QueryData, Error, TData> = {}
) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: workplanChecklistQueryKeys.list(patientId || 'no-visit-id'),
    queryFn: ({ signal }) => getPatientNextFollowUp({ patientId }, signal),
    enabled: enabled && !!patientId,
    ...options,
  })
}
