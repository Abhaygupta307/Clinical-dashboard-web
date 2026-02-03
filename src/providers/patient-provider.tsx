'use client'
import Error from '@/components/error'
import {
  CareGoals,
  IViewAllAssessments,
  SignedInUser,
  User,
} from '@/types/data'
// Toaster removed - using native Toast instead
import { Toaster } from '@/components/ui/toaster'
import { useSearchParams } from 'next/navigation'
import { PropsWithChildren, createContext, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
export interface IPatientContext {
  patientId: string
  setPatientId: React.Dispatch<React.SetStateAction<string>>
  sfPatientId: string
  setSfPatientId: React.Dispatch<React.SetStateAction<string>>
  setPatientSummary: React.Dispatch<React.SetStateAction<string>>
  setPatientDetail: React.Dispatch<React.SetStateAction<User | undefined>>
  podContextData: string
  setPodContextData: React.Dispatch<React.SetStateAction<string>>
  patientSummary: string
  doRefresh: () => void
  reload: number
  currentView?: string
  profile?: SignedInUser
  patientDetail?: User
  encounterId?: string
  visitNavigatorCompleted: boolean
  setVisitNavigatorCompleted: React.Dispatch<React.SetStateAction<boolean>>
  setSelectedData: React.Dispatch<
    React.SetStateAction<IViewAllAssessments | undefined>
  >
  selectedData?: IViewAllAssessments
  carePlanStatus?: string
  setCarePlanStatus: React.Dispatch<React.SetStateAction<string>>
  patientFetchError: null | string
  setPatientFetchError: React.Dispatch<React.SetStateAction<null | string>>
  setCurrentView: React.Dispatch<React.SetStateAction<undefined | string>>
  careGoals: CareGoals[] | undefined
  setCareGoals: React.Dispatch<React.SetStateAction<CareGoals[] | undefined>>
  careGoalRefresh?: () => void
  setCareGoalRefresh: React.Dispatch<
    React.SetStateAction<(() => void) | undefined>
  >
}

export const PatientContext = createContext<IPatientContext>({} as any)

export const PatientProvider: React.FC<
  PropsWithChildren & {
    patientId: string
    encounterId?: string
  }
> = ({ children, patientId: patient, encounterId }) => {
  const query = useSearchParams()
  const error = useSelector(
    (state: { patient: { error: string | null } }) => state.patient.error
  )
  const [hideRightNav, setHideRightNav] = useState(false)
  const [currentView, setCurrentView] = useState<string>()
  const [careGoals, setCareGoals] = useState<CareGoals[]>()
  const [patientId, setPatientId] = useState<string>(patient)
  const [sfPatientId, setSfPatientId] = useState<string>('')
  const [loadCount, setLoadCount] = useState<number>(0)
  const [patientDetail, setPatientDetail] = useState<User>()
  const [podContextData, setPodContextData] = useState('')
  const [patientSummary, setPatientSummary] = useState<string>('')
  const [visitNavigatorCompleted, setVisitNavigatorCompleted] =
    useState<boolean>(false)
  const [selectedData, setSelectedData] = useState<IViewAllAssessments>()
  const [carePlanStatus, setCarePlanStatus] = useState<string>('')
  const [patientFetchError, setPatientFetchError] = useState<null | string>(
    null
  )
  const [careGoalRefresh, setCareGoalRefresh] = useState<
    (() => void) | undefined
  >()
  const doRefresh = () => {
    setLoadCount((old) => old + 1)
  }

  useEffect(() => {
    if (query.has('view')) {
      setCurrentView(query.get('view') || 'dashboard')
    }

    // window.addEventListener('message', (e) => {
    //   if (e.origin !== process.env.NEXT_PUBLIC_POPHEALTH_BASE_URL) return
    //   if (typeof e.data == 'string' && e.data.includes('patientId')) {
    //     const url = new URL(window.location.href)
    //     url.searchParams.set('patientId', JSON.parse(e.data).patientId)
    //     window.location.href = url.toString()
    //   }
    // })
  }, [query])

  return (
    <PatientContext.Provider
      value={{
        patientId,
        setPatientId,
        setSfPatientId,
        sfPatientId,
        doRefresh,
        reload: loadCount,
        currentView,
        patientSummary,
        setPatientSummary,
        patientDetail,
        setPatientDetail,
        encounterId,
        visitNavigatorCompleted,
        setVisitNavigatorCompleted,
        podContextData,
        setPodContextData,
        selectedData,
        setSelectedData,
        carePlanStatus,
        setCarePlanStatus,
        patientFetchError,
        setPatientFetchError,
        setCurrentView,
        careGoals,
        setCareGoals,
        careGoalRefresh,
        setCareGoalRefresh,
      }}
    >
      {error ? (
        <div className="mt-[82px]">
          <Error error={error} />
        </div>
      ) : (
        children
      )}
      <Toaster />
    </PatientContext.Provider>
  )
}
