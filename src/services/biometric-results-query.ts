import { BiometricData, SocialDeterminant } from '@/types/data'
import { useQuery } from '@tanstack/react-query'
import { biometricResultsQueryKeys, socialDeterminantQueryKeys } from './keys'
import { UseQueryOptions } from './types'

type Variables = {
  patientId: string
  fields: string[]
  type: 'labs' | 'vitals'
}

export async function getBiometricResults(
  { patientId, fields, type }: Variables,
  signal?: AbortSignal
) {
  if (!patientId) {
    throw new Error('patientId is required')
  }

  let url = '/api/biometric-labs?patientId=' + patientId

  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify({
      data: {
        biometricFields: fields,
        recordType: type,
      },
    }),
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

  return data as BiometricData[]
}

type QueryData = Awaited<ReturnType<typeof getBiometricResults>>

export const useBiometricResultsQuery = <TData = QueryData>(
  { patientId, fields, type }: Variables,
  { enabled = true, ...options }: UseQueryOptions<QueryData, Error, TData> = {}
) => {
  return useQuery<QueryData, Error, TData>({
    queryKey: biometricResultsQueryKeys.list(patientId, fields, type),
    queryFn: ({ signal }) =>
      getBiometricResults({ patientId, fields, type }, signal),
    enabled: enabled && !!patientId && !!fields && fields.length > 0 && !!type,
    ...options,
  })
}
