import { SocialDeterminantTypesPicklist } from '@/types/data'
import { useQuery } from '@tanstack/react-query'
import { socialDeterminantQueryKeys } from './keys'
import { UseQueryOptions } from './types'

export async function getSocialDeterminantsTypesPicklist(signal?: AbortSignal) {
  let url = '/api/social-determinants-health/types-picklist'

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch social determinants types`)
  }

  const data = await response.json()

  if (!data || !Array.isArray(data)) {
    throw new Error('Invalid response format for social determinants')
  }

  return data as SocialDeterminantTypesPicklist[]
}

type QueryData = Awaited<ReturnType<typeof getSocialDeterminantsTypesPicklist>>

export const useSocialDeterminantsTypesPicklistQuery = <TData = QueryData>({
  enabled = true,
  ...options
}: UseQueryOptions<QueryData, Error, TData> = {}) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: socialDeterminantQueryKeys.typesPicklist(),
    queryFn: ({ signal }) => getSocialDeterminantsTypesPicklist(signal),
    enabled: enabled,
    ...options,
  })
}
