import { SocialDeterminantReferral } from '@/types/data'
import { useQuery } from '@tanstack/react-query'
import { socialDeterminantQueryKeys } from './keys'
import { UseQueryOptions } from './types'

type Variables = {
  parentCareBarrierId: string
}

export async function getSocialDeterminantReferrals(
  { parentCareBarrierId }: Variables,
  signal?: AbortSignal
) {
  if (!parentCareBarrierId) {
    throw new Error('parentCareBarrierId is required')
  }

  let url =
    '/api/social-determinants-health/referrals?parentCareBarrierId=' +
    parentCareBarrierId

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(
      `Failed to fetch social determinant referrals for ${parentCareBarrierId}`
    )
  }

  const data = await response.json()

  if (!data || !Array.isArray(data)) {
    throw new Error('Invalid response format for social determinants')
  }

  return data as SocialDeterminantReferral[]
}

type QueryData = Awaited<ReturnType<typeof getSocialDeterminantReferrals>>

export const useSocialDeterminantReferralsQuery = <TData = QueryData>(
  { parentCareBarrierId, patientId }: Variables & { patientId: string },
  { enabled = true, ...options }: UseQueryOptions<QueryData, Error, TData> = {}
) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: socialDeterminantQueryKeys.referralList(
      patientId,
      parentCareBarrierId
    ),
    queryFn: ({ signal }) =>
      getSocialDeterminantReferrals({ parentCareBarrierId }, signal),
    enabled: enabled && !!parentCareBarrierId,
    ...options,
  })
}
