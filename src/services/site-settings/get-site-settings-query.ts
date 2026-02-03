import { useQueries, useQuery } from '@tanstack/react-query'
import { UseQueryOptions } from '../types'
import { siteSettingsQueryKeys } from './keys'
import { SiteSettings } from './types'

export async function getSiteSettingsList(signal?: AbortSignal) {
  const url = `/api/app-config?key=P360:AppPublicSettings&type=json`

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to search SiteSettings with patient id:`)
  }

  const data = await response.json()
  return data as SiteSettings
}

export async function getFeatureFlags(signal?: AbortSignal) {
  const url = `/api/app-config?key=P360:FeatureFlags&type=json`

  const response = await fetch(url, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to search SiteSettings with patient id:`)
  }

  const data = await response.json()
  return data as { [name: string]: boolean }
}

type QueryData = Awaited<Promise<SiteSettings>>

export const useSiteSettingsQueries = <TData = QueryData>({
  enabled = true,
}: UseQueryOptions<QueryData, Error, TData> = {}) => {
  return useQueries({
    queries: [
      {
        queryKey: siteSettingsQueryKeys.list(),
        queryFn: ({ signal }) => getSiteSettingsList(signal),
        enabled: !!enabled,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
      {
        queryKey: siteSettingsQueryKeys.featureFlags(),
        queryFn: ({ signal }) => getFeatureFlags(signal),
        enabled: !!enabled,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
    ],
    combine: (result) => {
      return {
        appSetting: { ...result[0].data },
        featureFlags: { ...result[1].data },
      }
    },
  })
}
