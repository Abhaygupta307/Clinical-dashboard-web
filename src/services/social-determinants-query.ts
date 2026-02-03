import { SocialDeterminant } from '@/types/data'
import { useQuery } from '@tanstack/react-query'
import { socialDeterminantQueryKeys } from './keys'
import { UseQueryOptions } from './types'

type Variables = {
  patientId: string
}

export async function getSocialDeterminants(
  { patientId }: Variables,
  signal?: AbortSignal
) {
  if (!patientId) {
    throw new Error('patientId is required')
  }

  let url = '/api/social-determinants-health?patientId=' + patientId

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(
      `Failed to fetch social determinants for patient ${patientId}`
    )
  }

  const data = await response.json()

  if (!data || !Array.isArray(data)) {
    throw new Error('Invalid response format for social determinants')
  }

  return data as SocialDeterminant[]
}

type QueryData = Awaited<ReturnType<typeof getSocialDeterminants>>

export const useSocialDeterminantsQuery = <TData = QueryData>(
  { patientId }: Variables,
  { enabled = true, ...options }: UseQueryOptions<QueryData, Error, TData> = {}
) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: socialDeterminantQueryKeys.list(patientId),
    queryFn: ({ signal }) => getSocialDeterminants({ patientId }, signal),
    enabled: enabled && !!patientId,
    ...options,
  })
}
