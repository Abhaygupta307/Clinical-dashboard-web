import { RootState } from '@/redux/store'
import {
  Analytes,
  Assessment,
  BiometricData,
  HPIImportPayload,
  IViewAllAssessments,
} from '@/types/data'
// @monogram/ui import removed
import axios from 'axios'
import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { useSelector } from 'react-redux'
import { buildAnalytes } from './utils'
import { usePatientDetail } from '@/hooks/usePatientDetail'

interface State {
  selectedAssessment: IViewAllAssessments[]
  selectedLabRecords: BiometricData[]
  selectedVitalRecords: BiometricData[]
  loading?: boolean
  importMethod?: 'manual' | 'auto' | undefined
}

interface Actions {
  reset: () => void
  import: () => void
  getSelectedAssessmentObject: () => Record<string, boolean>
  setSelectedLabRecords: React.Dispatch<React.SetStateAction<BiometricData[]>>
  setSelectedVitalRecords: React.Dispatch<React.SetStateAction<BiometricData[]>>
  setSelectedAssessment: React.Dispatch<
    React.SetStateAction<IViewAllAssessments[]>
  >
  setImportMethod: React.Dispatch<
    React.SetStateAction<'manual' | 'auto' | undefined>
  >
}

const StateContext = createContext<State>({
  selectedAssessment: [],
  selectedLabRecords: [],
  selectedVitalRecords: [],
  loading: false,
  importMethod: undefined,
})

const ActionsContext = createContext<Actions>({
  getSelectedAssessmentObject: () => ({}),
  setSelectedAssessment: () => {},
  setSelectedLabRecords: () => {},
  setSelectedVitalRecords: () => {},
  setImportMethod: () => {},
  import: () => {},
  reset: () => {},
})

export const useImportHPI = () => {
  const context = useContext(StateContext)

  if (!context) {
    throw new Error(
      'useImportBiometric must be used within ImportBiometricProvider'
    )
  }
  return context
}

export const useImportHPIActions = () => {
  const context = useContext(ActionsContext)

  if (!context) {
    throw new Error(
      'useImportBiometricActions must be used within ImportBiometricProvider'
    )
  }
  return context
}

export const Provider = ({
  children,
  onImportSuccess,
}: PropsWithChildren<{
  onImportSuccess?: () => void
}>) => {
  const athenaId = useSelector(
    (state: RootState) => state.patient.data?.athenaId
  )
  const encounterId = useSelector(
    (state: RootState) => state.patient.encounterId
  )
  const { data, isLoading, error } = usePatientDetail()

  const [loading, setLoading] = useState(false)
  const [selectedAssessment, setSelectedAssessment] = useState<
    IViewAllAssessments[]
  >([])

  const [selectedLabRecords, setSelectedLabRecords] = useState<BiometricData[]>(
    []
  )

  const [selectedVitalRecords, setSelectedVitalRecords] = useState<
    BiometricData[]
  >([])

  const [importMethod, setImportMethod] = useState<
    'manual' | 'auto' | undefined
  >(undefined)

  const reset = useCallback(() => {
    setSelectedVitalRecords([])
    setSelectedLabRecords([])
    setSelectedAssessment([])
    setImportMethod('auto')
    setLoading(false)
  }, [])

  const handleImportClick = async () => {
    try {
      setLoading(true)
      const analytes =
        importMethod === 'auto' ? [] : buildAnalytes(selectedLabRecords || [])
      const vitals =
        importMethod === 'auto' ? [] : buildAnalytes(selectedVitalRecords || [])

      if (
        !Array.isArray(selectedAssessment) ||
        selectedAssessment.length === 0
      ) {
        toast({
          description: 'Please select at least one assessment.',
          variant: 'destructive',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 1500,
        })
        setLoading(false)
        return
      }

      const payload: HPIImportPayload = {
        salesforceid: data?.patientId || '',
        analytes,
        vitals,
        assessmentrequests: selectedAssessment.map((a) => ({
          athenaId,
          assessmentSfId: a.id,
          encounterId: encounterId,
          assessmentText: '',
        })) as Assessment[],
        autoimport: importMethod === 'auto',
      }

      await setImportAssessmentData(payload)

      onImportSuccess?.()

      reset()
    } catch (e: unknown) {
      console.error('Import failed:', e)
      setTimeout(() => {
        setLoading(false)
      }, 1000)
    }
  }

  const setImportAssessmentData = async (payload: HPIImportPayload) => {
    try {
      const response = await axios.post(
        '/api/import-assessments-data',
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      )

      if (response.status === 200) {
        if (
          response.data &&
          response.data.import &&
          response.data.import != 'successful'
        ) {
          throw new Error('Failed to import data to Athena')
        }

        toast({
          description: 'Selected data imported successfully.',
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 2000,
        })
      }
      return response.data
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown Error'
      toast({
        description: 'Failed to import data to Athena',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 2000,
      })
      return Promise.reject(errorMessage)
    }
  }

  const actions = useMemo(
    () => ({
      reset,
      import: handleImportClick,
      getSelectedAssessmentObject: () =>
        selectedAssessment.reduce(
          (acc, curr) => {
            acc[curr.id] = true
            return acc
          },
          {} as Record<string, boolean>
        ),

      setSelectedLabRecords,
      setSelectedVitalRecords,
      setSelectedAssessment,
      setImportMethod,
    }),
    [
      reset,
      handleImportClick,
      selectedAssessment,
      setSelectedLabRecords,
      setSelectedVitalRecords,
      setSelectedAssessment,
      setImportMethod,
    ]
  )

  return (
    <StateContext.Provider
      value={{
        loading,
        importMethod,
        selectedAssessment,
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

