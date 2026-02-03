import { Workplan } from '@/types/data'
import { useQuery } from '@tanstack/react-query'
import { workplanChecklistQueryKeys } from './keys'
import { UseQueryOptions } from './types'

type Variables = {
  sfVisitId?: string | null
}

export async function getWorkplanChecklist(
  { sfVisitId }: Variables,
  signal?: AbortSignal
) {
  if (!sfVisitId) {
    throw new Error('sfVisitId is required')
  }

  let url = '/api/workplan/checklist?visitId=' + sfVisitId

  const response = await fetch(url, {
    signal,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      `Failed to fetch workplan checklist for visit id ${sfVisitId}`
    )
  }

  if (!data || !data.serviceAppointmentId) {
    throw new Error('No workplan checklist found')
  }

  return data as Workplan
}

type QueryData = Awaited<ReturnType<typeof getWorkplanChecklist>>

export const useWorkplanChecklistQuery = <TData = QueryData>(
  { sfVisitId }: Variables,
  { enabled = true, ...options }: UseQueryOptions<QueryData, Error, TData> = {}
) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: workplanChecklistQueryKeys.list(sfVisitId || 'no-visit-id'),
    queryFn: ({ signal }) => getWorkplanChecklist({ sfVisitId }, signal),
    enabled: enabled && !!sfVisitId,
    ...options,
  })
}
