import { useQuery } from '@tanstack/react-query'
import { UseQueryOptions } from '../types'
import { appConfigQueryKeys } from './keys'
import { AppConfig } from './types'
import { Variable } from 'lucide-react'

type Variable = {
  key?: string
  type?: 'string' | 'json'
}

export async function getAppConfigList(
  { key, type }: Variable,
  signal?: AbortSignal
) {
  const url = `/api/app-config`

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(
      `Failed to search AppConfigs with key: ${key} and type: ${type}`
    )
  }

  const data = await response.json()

  return data as AppConfig
}

type QueryData = Awaited<ReturnType<typeof getAppConfigList>>

export const useAppConfigListQuery = <TData = QueryData>(
  { key, type = 'string' }: Variable,
  { enabled = true, ...options }: UseQueryOptions<QueryData, Error, TData> = {}
) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: appConfigQueryKeys.list(key!, type),
    queryFn: ({ signal }) => getAppConfigList({ key, type }, signal),
    enabled: enabled && !!key,
    ...options,
  })
}
