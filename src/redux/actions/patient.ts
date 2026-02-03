/* eslint-disable unused-imports/no-unused-vars */
import { EmergencyContact, IExternalId, ReadMissionRisk } from '@/types/data'
import { Patient } from '@/types/patient'
import { Action } from '@reduxjs/toolkit'

export enum PatientTableActionTypes {
  SET_PATIENT = 'FETCH_PATIENTS',
  SET_PATIENT_ID = 'SET_PATIENT_ID',
  SET_PATIENT_ERROR = 'SET_PATIENT_ERROR',
  SET_ENCOUNTER_ID = 'SET_ENCOUNTER_ID',
  SET_PATIENT_CONSENT_STATUS = 'SET_PATIENT_CONSENT_STATUS',
  SET_PATIENT_READMISSION_RISK = 'SET_PATIENT_READMISSION_RISK',
  SET_PATIENT_EXTERNAL_ID = 'SET_PATIENT_EXTERNAL_ID',
  SET_PATIENT_CAREPLAN_ID = 'SET_PATIENT_CAREPLAN_ID',
  SET_PATIENT_EMERGENCY = 'SET_PATIENT_EMERGENCY',
}

interface ISetPatient extends Action {
  type: PatientTableActionTypes.SET_PATIENT
  payload: Patient
}

interface ISetPatientError extends Action {
  type: PatientTableActionTypes.SET_PATIENT_ERROR
  payload: string | null
}

interface ISetEncounterId extends Action {
  type: PatientTableActionTypes.SET_ENCOUNTER_ID
  payload: string | null
}

interface ISetPatientConsentStatus extends Action {
  type: PatientTableActionTypes.SET_PATIENT_CONSENT_STATUS
  payload: string | null
}

export interface ISetPatientEmergency extends Action {
  type: PatientTableActionTypes.SET_PATIENT_EMERGENCY
  payload: EmergencyContact | null
}

export interface ISetPatientReadmissionRisk extends Action {
  type: PatientTableActionTypes.SET_PATIENT_READMISSION_RISK
  payload: ReadMissionRisk | null
}

interface ISetPatientExternalId extends Action {
  type: PatientTableActionTypes.SET_PATIENT_EXTERNAL_ID
  payload: IExternalId | null
}

export interface ISetPatientCarePlanId extends Action {
  type: PatientTableActionTypes.SET_PATIENT_CAREPLAN_ID
  payload: string | null
}

export const setEncounterId = (
  encounterId: string | null
): ISetEncounterId => ({
  type: PatientTableActionTypes.SET_ENCOUNTER_ID,
  payload: encounterId,
})

export const setPatient = (patient: Patient): ISetPatient => ({
  type: PatientTableActionTypes.SET_PATIENT,
  payload: patient,
})

export const setPatientError = (error: string | null): ISetPatientError => ({
  type: PatientTableActionTypes.SET_PATIENT_ERROR,
  payload: error,
})

export const setPatientId = (id: string | null) => {
  return (
    dispatch: (arg0: {
      type: PatientTableActionTypes.SET_PATIENT_ID
      payload: string | null
    }) => void
  ) => {
    dispatch({
      type: PatientTableActionTypes.SET_PATIENT_ID,
      payload: id,
    })
  }
}

export const setPatientConsentStatus = (
  status: string | null
): ISetPatientConsentStatus => ({
  type: PatientTableActionTypes.SET_PATIENT_CONSENT_STATUS,
  payload: status,
})

export const setPatientReadmissionRisk = (
  risk: ReadMissionRisk | null
): ISetPatientReadmissionRisk => ({
  type: PatientTableActionTypes.SET_PATIENT_READMISSION_RISK,
  payload: risk,
})

export const setPatientExternalId = (
  externalId: IExternalId | null
): ISetPatientExternalId => ({
  type: PatientTableActionTypes.SET_PATIENT_EXTERNAL_ID,
  payload: externalId,
})

export const setPatientCarePlanId = (
  carePlanId: string | null
): ISetPatientCarePlanId => ({
  type: PatientTableActionTypes.SET_PATIENT_CAREPLAN_ID,
  payload: carePlanId,
})

export const setPatientEmergency = (
  emergency: EmergencyContact | null
): ISetPatientEmergency => ({
  type: PatientTableActionTypes.SET_PATIENT_EMERGENCY,
  payload: emergency,
})
