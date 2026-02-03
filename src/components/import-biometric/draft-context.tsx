import { BiometricData } from '@/types/data'
import {
  PropsWithChildren,
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react'

interface State {
  selectedLabRecords: BiometricData[]
  selectedVitalRecords: BiometricData[]
}

interface Actions {
  setSelectedLabRecords: React.Dispatch<React.SetStateAction<BiometricData[]>>
  setSelectedVitalRecords: React.Dispatch<React.SetStateAction<BiometricData[]>>
}

const StateContext = createContext<State>({
  selectedLabRecords: [],
  selectedVitalRecords: [],
})

const ActionsContext = createContext<Actions>({
  setSelectedLabRecords: () => {},
  setSelectedVitalRecords: () => {},
})

export const useImportHPIDraft = () => {
  const context = useContext(StateContext)

  if (!context) {
    throw new Error('useImportHPIDraft must be used within Provider')
  }
  return context
}

export const useImportHPIDraftActions = () => {
  const context = useContext(ActionsContext)

  if (!context) {
    throw new Error('useImportHPIDraftActions must be used within Provider')
  }
  return context
}

export const Provider = ({
  children,
}: PropsWithChildren<{
  onImportSuccess?: () => void
}>) => {
  const [selectedLabRecords, setSelectedLabRecords] = useState<BiometricData[]>(
    []
  )

  const [selectedVitalRecords, setSelectedVitalRecords] = useState<
    BiometricData[]
  >([])

  const actions = useMemo(
    () => ({
      setSelectedLabRecords,
      setSelectedVitalRecords,
    }),
    [setSelectedLabRecords, setSelectedVitalRecords]
  )

  return (
    <StateContext.Provider
      value={{
        selectedLabRecords,
        selectedVitalRecords,
      }}
    >
      <ActionsContext.Provider value={actions}>
        {children}
      </ActionsContext.Provider>
    </StateContext.Provider>
  )
}

