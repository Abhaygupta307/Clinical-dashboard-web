
'use client'


import {
  setEncounterId,
  setPatient,
  setPatientCarePlanId,
  setPatientConsentStatus,
  setPatientEmergency,
  setPatientError,
  setPatientExternalId,
  setPatientId,
  setPatientReadmissionRisk,
} from '@/redux/actions/patient'
import { RootState } from '@/redux/store'
import { Patient } from '@/types/patient'
import { useQueries, useQuery } from '@tanstack/react-query'
import { differenceInCalendarDays } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
export const usePatientDetail = () => {
  const dispatch = useDispatch()
  const [invalidate, setInvalidate] = useState(1)
  const patientId = useSelector((state: RootState) => state.patient.id)
  const visitId = useSearchParams().get('sfvisit')

  const { data, isLoading, error, refetch, isFetching } = useQuery<Patient>({
    queryKey: ['patient-detail'],
    queryFn: async () => {
      const res = await fetch(`/api/patient-detail?invalidate=${invalidate}`)
      if (!res.ok) {
        throw new Error('Failed to fetch patient detail')
      }

      const patientData: Patient = await res.json()

      // if (patientData.patientId) {
      //   const externalIdRes = fetch(
      //     `/api/external-id?patientId=${patientData.patientId}`
      //   )
      //   const readmissionRes = getReadmissionRes(patientData.patientId)
      //   const [externalId, readmissionRisk] = await Promise.allSettled([
      //     externalIdRes,
      //     readmissionRes,
      //   ])
      //   if (externalId.status === 'fulfilled') {
      //     const externalIdData = await externalId.value.json()
      //     patientData.externalId = externalIdData.externalId || null
      //   } else {
      //     patientData.externalId = null
      //   }

      //   if (
      //     readmissionRisk.status === 'fulfilled' &&
      //     typeof readmissionRisk.value === 'object'
      //   ) {
      //     const readmissionData = await readmissionRisk.value.json()
      //     patientData.readmissionRisk = readmissionData
      //   } else {
      //     patientData.readmissionRisk = null
      //   }
      // }
      setInvalidate(0)
      return patientData
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  })

  const additionPatientData = useQueries({
    queries: [
      {
        queryKey: ['external-id', patientId],
        queryFn: async () => {
          const res = await fetch(`/api/external-id?patientId=${patientId}`)
          if (!res.ok) {
            throw new Error('Failed to fetch external ID')
          }
          const data = await res.json()
          return data || null
        },
        staleTime: 60 * 1000 * 60,
        refetchOnWindowFocus: false,
        enabled: !!patientId && !!data,
      },
      {
        queryKey: ['readmission-risk', patientId],
        queryFn: async () => {
          const res = await getReadmissionRes(patientId!)
          if (res instanceof Response && !res.ok) {
            return null
          }

          if (typeof res === 'string') {
            return res
          }

          const data = await res.json()
          return data || null
        },
        staleTime: 60 * 1000 * 60,
        refetchOnWindowFocus: false,
        enabled: !!patientId && !!data,
      },
      {
        queryKey: ['comorbidities', patientId],
        queryFn: async () => {
          const res = await fetch(`/api/comorbidities?patientId=${patientId}`)
          if (!res.ok) {
            throw new Error('Failed to fetch comorbidities')
          }
          const data = await res.json()
          return data || null
        },
        staleTime: 60 * 1000 * 60,
        refetchOnWindowFocus: false,
        enabled: !!patientId && !!data,
      },
      {
        queryKey: [
          'emergency-contact',
          patientId,
          data?.state,
          data?.city,
          data?.postalCode,
        ],
        queryFn: async () => {
          const res = await fetch(
            `/api/patient-detail/emergency-contact?state=${data?.state}&city=${data?.city}&zip=${data?.postalCode}`
          )
          if (!res.ok) {
            throw new Error('Failed to fetch emergency contact')
          }
          const emergency = await res.json()
          return emergency || null
        },
        staleTime: 60 * 1000 * 60,
        refetchOnWindowFocus: false,
        enabled: !!patientId && !!data,
      },
      {
        queryKey: ['job', visitId],
        queryFn: async () => {
          const res = await fetch(`/api/job?visitId=${visitId}`)
          if (!res.ok) {
            throw new Error('Failed to fetch job')
          }
          const data = await res.json()
          const encounterId = data?.athenaEncounterId

          if (encounterId) {
            dispatch(setEncounterId(encounterId))
          }

          return data || null
        },
        enabled: !!visitId,
      },
    ],
    combine: (results) => {
      return {
        externalId: results[0].data || null,
        readmissionRisk: results[1].data || null,
        comorbidities: results[2].data || [],
        emergency: results[3].data || null,
      }
    },
  })

  const getReadmissionRes = (patientId: string) => {
    try {
      if (!data || !data.recentAdmissionDate) return Promise.resolve('')
      if (
        Math.abs(
          differenceInCalendarDays(
            toZonedTime(data.recentAdmissionDate, 'utc'),
            toZonedTime(new Date().toISOString().split('T')[0], 'utc')
          )
        ) > 30
      )
        return Promise.resolve('')

      return fetch(`/api/readmission-risk?patientId=${patientId}`)
    } catch (e: unknown) {
      if (e instanceof TypeError) return Promise.reject(e.message)
      else return Promise.reject('Unknown Error')
    }
  }

  const refreshPatient = () => {
    setInvalidate(1)
    refetch()
  }

  useEffect(() => {
    if (error) {
      dispatch(setPatientError(error.message))
    }
  }, [error])

  useEffect(() => {
    if (data) {
      setPatientId(data.patientId || null)(dispatch)
      dispatch(setPatient(data))
      dispatch(setPatientConsentStatus(data.consentStatus || null))
      dispatch(setPatientCarePlanId(data.careplanId || null))
    }
  }, [data])

  useEffect(() => {
    if (additionPatientData) {
      dispatch(setPatientExternalId(additionPatientData.externalId))
      dispatch(setPatientReadmissionRisk(additionPatientData.readmissionRisk))
      dispatch(setPatientEmergency(additionPatientData.emergency))
      dispatch(
        setPatient({
          ...data,
          comorbidities: additionPatientData.comorbidities,
        } as Patient)
      )
    }
  }, [additionPatientData])

  return {
    data,
    isLoading,
    isFetching,
    error: error ? (error as Error).message : null,
    refreshPatient,
  }
}
