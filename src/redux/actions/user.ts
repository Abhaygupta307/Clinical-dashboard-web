/* eslint-disable unused-imports/no-unused-vars */
import { SignedInUser } from '@/types/data'
import { Action } from '@reduxjs/toolkit'

export enum UserActionTypes {
  SET_USER = 'SET_USER',
}

interface ISetUser extends Action {
  type: UserActionTypes.SET_USER
  payload: SignedInUser
}

export const setUser = (user: SignedInUser): ISetUser => ({
  type: UserActionTypes.SET_USER,
  payload: user,
})
