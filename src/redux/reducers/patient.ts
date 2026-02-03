import { Patient } from '@/types/patient'
import { PatientTableActionTypes } from '../actions/patient'
import { EmergencyContact, IExternalId, ReadMissionRisk } from '@/types/data'

interface PatientState {
  id: string | null
  encounterId?: string | null
  data: Patient | null
  readmissionRisk?: ReadMissionRisk | null
  externalId?: IExternalId | null
  consent?: string | null
  error: string | null
  careplanId?: string | null
  emergency: EmergencyContact | null
}

const initialState: PatientState = {
  id: null,
  data: null,
  error: null,
  encounterId: null,
  readmissionRisk: null,
  externalId: null,
  consent: null,
  careplanId: null,
  emergency: null,
}

export function patientReducer(
  state = initialState,
  action: any
): PatientState {
  switch (action.type) {
    case PatientTableActionTypes.SET_PATIENT:
      return {
        ...state,
        data: action.payload,
        error: null,
      }
    case PatientTableActionTypes.SET_PATIENT_ID:
      return {
        ...state,
        id: action.payload,
      }
    case PatientTableActionTypes.SET_ENCOUNTER_ID:
      return {
        ...state,
        encounterId: action.payload,
      }
    case PatientTableActionTypes.SET_PATIENT_ERROR:
      return {
        ...state,
        data: null,
        error: action.payload,
      }
    case PatientTableActionTypes.SET_PATIENT_READMISSION_RISK:
      return {
        ...state,
        readmissionRisk: action.payload,
      }
    case PatientTableActionTypes.SET_PATIENT_EXTERNAL_ID:
      return {
        ...state,
        externalId: action.payload,
      }
    case PatientTableActionTypes.SET_PATIENT_CONSENT_STATUS:
      return {
        ...state,
        consent: action.payload,
      }
    case PatientTableActionTypes.SET_PATIENT_CAREPLAN_ID:
      return {
        ...state,
        careplanId: action.payload,
      }
    case PatientTableActionTypes.SET_PATIENT_EMERGENCY:
      return {
        ...state,
        emergency: action.payload,
      }
    default:
      return state
  }
}
