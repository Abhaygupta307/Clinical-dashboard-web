import {
  fetchCareGoals,
  setCareGoals,
  setCareGoalsError,
} from '@/redux/actions/care-goals'
import { RootState } from '@/redux/store'
import { CareGoals } from '@/types/data'
import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useFetch from './useFetch'
import { getCookie } from 'cookies-next'
import { reorderArray } from '@/libs/utils'

export const useCareGoals = () => {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const dispatch = useDispatch()
  const { data, refresh, isLoading, error } = useFetch<CareGoals[]>(
    `/api/care-goals`,
    'json',
    false
  )

  useEffect(() => {
    if (isLoading) {
      dispatch(fetchCareGoals())
    }
  }, [isLoading])

  // useEffect(() => {
  //   if (data) {
  //     dispatch(setCareGoals(data))
  //   }
  // }, [data])

  useEffect(() => {
    if (!data) {
      return
    }

    if (Array.isArray(data) && data.length === 0) {
      dispatch(setCareGoals(data))
      return
    }

    try {
      const cookie = getCookie('careGoalsId') as string
      const ids = cookie ? JSON.parse(cookie) : []
      const reorderedData: CareGoals[] =
        ids.length > 0 ? reorderArray([...data], ids) : data
      dispatch(setCareGoals(reorderedData))
    } catch (error) {
      dispatch(setCareGoals(data))
    }
  }, [data])

  const getData = useCallback(() => {
    if (sfPatientId) {
      refresh({ patientId: sfPatientId })
    }
  }, [sfPatientId])

  useEffect(() => {
    if (error) {
      dispatch(
        setCareGoalsError(
          error || 'An error occurred while fetching care goals.'
        )
      )
    }
  }, [error])

  return {
    data,
    getCareGoals: getData,
    isLoading,
    error,
  }
}
