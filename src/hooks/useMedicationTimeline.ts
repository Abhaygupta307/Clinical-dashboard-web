import { PatientContext } from '@/providers/patient-provider'
import { useContext, useEffect, useMemo, useState } from 'react'
import useFetch from './useFetch'
import {
  CurrentMedicationResponse,
  MedicationSFPayload,
  MedicationStatement,
} from '@/types/data'
import { reconcileMedication } from '@/libs/utils'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'

export const useMedicationTimeline = () => {
  const patientDetail = useSelector((state: RootState) => state.patient.data)
  const [isPending, setIsPending] = useState(true)
  const { data, error, isLoading, refresh } =
    useFetch<CurrentMedicationResponse>(
      '/api/current-medications',
      'json',
      false
    )

  const {
    data: medRedis,
    isLoading: medRedisLoading,
    refresh: fetchRedis,
  } = useFetch<MedicationSFPayload[]>(
    '/api/current-redis-medications',
    'json',
    false
  )

  useEffect(() => {
    if (patientDetail) {
      refresh({
        patientId: patientDetail.patientId,
        athenaId: patientDetail.athenaId,
        athenaDepartmentId: patientDetail.athenaDepartment,
        status: 'HISTORIC,REVERSAL,ENTERED_IN_ERROR',
      })
      fetchRedis({
        patientId: patientDetail.patientId,
      })
    }
  }, [patientDetail])

  useEffect(() => {
    if (!!patientDetail?.athenaId && !isLoading && !medRedisLoading) {
      setIsPending(false)
    } else {
      setIsPending(true)
    }
  }, [isLoading, medRedisLoading])

  const allMedsList = useMemo(
    () =>
      reconcileMedication(
        [...(data?.sfRecords || [])],
        [...(medRedis || [])],
        ['HISTORIC', 'ENTERED IN ERROR']
      ),
    [data?.sfRecords, medRedis]
  )

  const [historic, reversal, enteredInError] = (allMedsList ?? []).reduce(
    (acc, medication) => {
      if (medication.status === 'HISTORIC') {
        acc[0].push(medication)
      } else if (medication.status === 'REVERSAL') {
        acc[1].push(medication)
      } else {
        acc[2].push(medication)
      }
      return acc
    },
    [[], [], []] as [
      MedicationStatement[],
      MedicationStatement[],
      MedicationStatement[],
    ]
  )

  return {
    isPending,
    historic,
    reversal,
    enteredInError,
    allMedsList,
  }
}
