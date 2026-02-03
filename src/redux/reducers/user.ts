import { SignedInUser } from '@/types/data'
import { UserActionTypes } from '../actions/user'

interface UserState extends SignedInUser {}

const initialState: UserState = {
  email: '',
  name: '',
  id: '',
  roleId: '',
  title: '',
  pod: '',
  region: '',
}

export function userReducer(state = initialState, action: any): UserState {
  switch (action.type) {
    case UserActionTypes.SET_USER:
      return {
        ...state,
        ...action.payload,
      }
    default:
      return state
  }
}
