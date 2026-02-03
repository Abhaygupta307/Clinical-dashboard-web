/* eslint-disable unused-imports/no-unused-vars */
import { Patient } from '@/types/patient'
import { Action } from '@reduxjs/toolkit'

export enum CareGoalsActionTypes {
  SET_DATA = 'SET_CARE_GOALS',
  SET_ERROR = 'SET_CARE_GOALS_ERROR',
  FETCH_DATA = 'FETCH_CARE_GOALS',
}

interface IFetchCareGoals extends Action {
  type: CareGoalsActionTypes.FETCH_DATA
}

interface ISetCareGoals extends Action {
  type: CareGoalsActionTypes.SET_DATA
  payload: any
}

interface ISetCareGoalsError extends Action {
  type: CareGoalsActionTypes.SET_ERROR
  payload: string | null
}

export const fetchCareGoals = (): IFetchCareGoals => ({
  type: CareGoalsActionTypes.FETCH_DATA,
})

export const setCareGoals = (data: any): ISetCareGoals => ({
  type: CareGoalsActionTypes.SET_DATA,
  payload: data,
})
export const setCareGoalsError = (
  error: string | null
): ISetCareGoalsError => ({
  type: CareGoalsActionTypes.SET_ERROR,
  payload: error,
})
