import { useQuery } from '@tanstack/react-query'
import { UseQueryOptions } from '../types'
import { appConfigQueryKeys } from './keys'
import { Profile } from './types'
import { Variable } from 'lucide-react'

type Variable = {
  key?: string
  type?: 'string' | 'json'
}

export async function getSessionProfile(signal?: AbortSignal) {
  const url = `/api/session`

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to load profile`, { cause: 401 })
  }

  const data = await response.json()

  return data as Profile
}

type QueryData = Awaited<ReturnType<typeof getSessionProfile>>

export const useSessionProfileQuery = <TData = QueryData>({
  enabled = true,
  ...options
}: UseQueryOptions<QueryData, Error, TData> = {}) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: appConfigQueryKeys.profile(),
    queryFn: ({ signal }) => getSessionProfile(signal),
    enabled: enabled,
    ...options,
  })
}
