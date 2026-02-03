import { CareGoals } from '@/types/data'
import { CareGoalsActionTypes } from '../actions/care-goals'

interface CareGoalsState {
  data: CareGoals[]
  error: string | null
  isLoading: boolean
}

const initialState: CareGoalsState = {
  data: [],
  error: null,
  isLoading: false,
}

export function careGoalsReducer(
  state = initialState,
  action: any
): CareGoalsState {
  switch (action.type) {
    case CareGoalsActionTypes.FETCH_DATA:
      return {
        ...state,
        isLoading: true,
        error: null,
      }
    case CareGoalsActionTypes.SET_DATA:
      return {
        ...state,
        data: action.payload,
        error: null,
        isLoading: false,
      }
    case CareGoalsActionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        data: [],
        isLoading: false,
      }
    default:
      return state
  }
}
