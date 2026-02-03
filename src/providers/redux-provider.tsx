'use client'
import { setEncounterId } from '@/redux/actions/patient'
import { AppStore, makeStore } from '@/redux/store' // Adjust the import path to your store
import React, { ReactNode, useRef } from 'react'
import { Provider } from 'react-redux'

interface ReduxProviderProps {
  children: ReactNode
  encounterId?: string // Optional, adjust as needed
  patientId?: string | null // Optional, adjust as needed
}

const ReduxProvider: React.FC<ReduxProviderProps> = ({
  children,
  patientId,
  encounterId,
}) => {
  const storeRef = useRef<AppStore | null>(null)
  if (!storeRef.current) {
    storeRef.current = makeStore()
    if (isNaN(Number(patientId))) {
      storeRef.current.dispatch({
        type: 'SET_PATIENT_ID',
        payload: patientId,
      })
    }
    if (encounterId) {
      storeRef.current.dispatch(setEncounterId(encounterId))
    }
  }

  return <Provider store={storeRef.current}>{children}</Provider>
}

export default ReduxProvider
