import { reconcileMedication } from '@/libs/utils'
import { RootState } from '@/redux/store'
import {
  CurrentMedicationResponse,
  MedicationSFPayload,
  MedicationStatement,
} from '@/types/data'
import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import useFetch from './useFetch'

export const useMedication = ({
  savedData,
}: {
  savedData: MedicationStatement[]
}) => {
  const {
    id: patientId,
    data: patientDetail,
    encounterId,
  } = useSelector((state: RootState) => state.patient)
  const profile = useSelector((state: RootState) => state.user)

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

  const refetch = () => {
    if (!patientDetail) return
    refresh({
      patientId: patientDetail.patientId,
      athenaId: patientDetail.athenaId,
      athenaDepartmentId: patientDetail.athenaDepartment,
    })
    fetchRedis({
      patientId: patientDetail.patientId,
    })
  }

  const existRxNorms = useMemo(() => {
    return new Set([
      ...(data?.sfRecords?.map((med) => med.medication?.rxNormCode) || []),
      ...(medRedis?.map((med) => (med as any)?.medRequest?.rxnormCode) || []),
      ...savedData?.map((saved) => saved.medication?.rxNormCode),
    ])
  }, [data?.sfRecords, medRedis, savedData])

  const existGpi14Codes = useMemo(() => {
    return new Set([
      ...(data?.sfRecords?.map((med) => med.medication?.gpi14Code) || []),
      ...(medRedis?.map((med) => (med as any)?.medRequest?.gpi14Code) || []),
      ...savedData?.map((saved) => saved.medication?.gpi14Code),
    ])
  }, [data?.sfRecords, medRedis, savedData])

  const updatedId = useMemo(() => {
    return new Set(
      savedData?.map(
        (med) =>
          med.id || med.entryId || med.medicationRequest?.customMedicationId
      )
    )
  }, [savedData])

  useEffect(() => {
    if (!isLoading && !medRedisLoading) {
      setIsPending(false)
    } else {
      setIsPending(true)
    }
  }, [isLoading, medRedisLoading, patientDetail?.athenaId])

  useEffect(() => {
    if (patientDetail) {
      refresh({
        patientId: patientDetail.patientId,
        athenaId: patientDetail.athenaId,
        athenaDepartmentId: patientDetail.athenaDepartment,
      })
      fetchRedis({
        patientId: patientDetail.patientId,
      })
    }
  }, [patientDetail])

  const athenaMeds = data?.athenaRecords
    ?.map((med) => ({
      needToReconcile:
        // !!med.medication?.rxNormCode &&
        // !existRxNorms.has(med.medication?.rxNormCode) &&
        // med.medication?.rxNormCode !== '0',
        !med.readonly &&
        !!med.medication?.gpi14Code &&
        !existGpi14Codes.has(med.medication?.gpi14Code) &&
        med.medication.gpi14Code !== '0',
      ...med,
    }))
    .sort((a, b) => {
      return (a.medication?.name || '').localeCompare(b.medication?.name || '')
      // if (!a.needToReconcile && !b.needToReconcile) {
      //   return (a.medication?.name || '').localeCompare(
      //     b.medication?.name || ''
      //   )
      // } else if (a.needToReconcile && !b.needToReconcile) {
      //   return -1
      // } else {
      //   return 1
      // }
    })
  const athenaMedsNeedToReconcile = athenaMeds?.filter((med) => {
    return med.needToReconcile && !updatedId.has(med.id || med.entryId)
  })

  const allMedsList = useMemo(
    () =>
      reconcileMedication(
        [...(data?.sfRecords || []), ...(athenaMeds || [])],
        [...(medRedis || [])]
      ),
    [data?.sfRecords, medRedis, athenaMeds]
  )

  const [activeMeds, pharmacyClaimMeds] = useMemo(
    () =>
      [
        ...(savedData || []),
        ...allMedsList.filter(
          (e) =>
            !updatedId.has(
              e.id || e.entryId || e.medicationRequest?.customMedicationId
            )
        ),
      ]
        .filter(
          (e) => e.status == 'ACTIVE' || e.medicationRequest?.status == 'ACTIVE'
        )
        .sort((a, b) => {
          return a.medication?.name.localeCompare(b.medication?.name || '') || 0
        })
        .reduce(
          (acc, medication) => {
            if (
              !medication.medicationDosage?.dose?.toString() ||
              !medication.medicationDosage?.howOften ||
              !medication.medicationDosage?.route
            ) {
              acc[1].push(medication)
            } else {
              acc[0].push(medication)
            }
            return acc
          },
          [[], []] as [MedicationStatement[], MedicationStatement[]]
        ),
    [savedData, allMedsList, updatedId]
  )
  const redisNeedToImport = useMemo(
    () => (medRedis?.length || 0) + savedData.length,
    [medRedis, savedData]
  )

  const medToReconcile = useMemo(() => {
    return (
      (athenaMedsNeedToReconcile?.filter((e) => !e.readonly)?.length || 0) +
      (pharmacyClaimMeds?.filter((e) => !e.readonly)?.length || 0)
    )
  }, [athenaMedsNeedToReconcile, pharmacyClaimMeds])

  const incompatibleMeds = useMemo(
    () => activeMeds.filter((med) => !med.isValidMedId),
    [activeMeds]
  )
  const missingRequiredFields = useMemo(
    () =>
      activeMeds.filter(
        (med) =>
          !med.medicationDosage?.dose?.toString() ||
          !med.medicationDosage?.howOften ||
          !med.medicationDosage?.route ||
          !med.medicationDosage?.unit
      ),
    [activeMeds]
  )

  return {
    profile,
    isPending,
    patientId,
    data,
    activeMeds,
    pharmacyClaimMeds,
    athenaMeds,
    athenaMedsNeedToReconcile,
    medToReconcile,
    medRedis,
    redisNeedToImport,
    refetch,
    encounterId,
    incompatibleMeds,
    missingRequiredFields,
  }
}
