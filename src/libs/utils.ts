import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import base64url from 'base64url'
import {
  differenceInCalendarDays,
  differenceInYears,
  format,
  parseISO,
} from 'date-fns'
import { formatInTimeZone, toZonedTime } from 'date-fns-tz'
import {
  BiometricData,
  BiometricLabsData,
  CBOOption,
  ITrendData,
  Medication,
  MedicationPayload,
  MedicationRequest,
  MedicationStatement,
  PatientMedicationDosage,
  SignedInUser,
  VitalsBiometricData,
} from '@/types/data'
import {
  biometricResultsAnemiaFields,
  biometricResultsCardiacFields,
  biometricResultsCardiologyImagingFields,
  biometricResultsChemistryFields,
  biometricResultsCoagulationFields,
  biometricResultsCompactViewFields,
  biometricResultsCompleteBloodCountFields,
  biometricResultsDrugDosingFields,
  biometricResultsEndocrineFields,
  biometricResultsLipidsFields,
  biometricResultsMicroFields,
  biometricResultsPreventativeFields,
  biometricResultsPreventativeImagingFields,
  biometricResultsPulmonaryFunctionFields,
  biometricResultsPulmonarySpirometryFields,
  biometricResultsUrineFields,
} from './biometric-fields'
import { resloveValidation } from './biometric-validations'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function capitalize(text: string) {
  if (!text) return ''
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function toPascalCase(text: string) {
  const words = text
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
  return words.join(' ')
}

async function random(size: number) {
  const { randomBytes } = await import('crypto')
  return randomBytes(size).toString('hex')
}

export async function generateCodeVerifier(size: number = 43) {
  return await random(size)
}

export async function generateCodeChallengeFromVerifier(v: string) {
  const { createHash } = await import('crypto')
  const buffer = await createHash('sha256').update(v).digest('base64')
  return base64url.fromBase64(buffer)
}

export function getQueryString() {
  try {
    var queryStringKeyValue = window.parent.location.search
      .replace('?', '')
      .split('&')
    var qsJsonObject: { [name: string]: string } = {}
    if (queryStringKeyValue) {
      for (let i = 0; i < queryStringKeyValue.length; i++) {
        qsJsonObject[queryStringKeyValue[i].split('=')[0]] =
          queryStringKeyValue[i].split('=')[1]
      }
    }
    return qsJsonObject || null
  } catch (err) {
    return null
  }
}

export const getGfrCondition = (val: number) => {
  if (val >= 60) return 'good'
  if (val >= 45) return 'warning'
  if (val >= 30) return 'warning1'
  if (val >= 15) return 'warning2'
  return 'need-action'
}

export const parseTrendData = (
  data: {
    date: string
    value: string
    modifiedBy?: string
    weightDifference?: number | null
  }[]
) => {
  return data
    .sort((a, b) => {
      const dateA = new Date(a.date)
      const dateB = new Date(b.date)
      if (dateA < dateB) return -1
      if (dateB < dateA) return 1
      return 0
    })
    .map((d) => ({
      date: format(new Date(d.date), 'MMM dd, yyyy'),
      a: Number(d.value.toString().replaceAll(' ', '').split('/')[0]),
      b: Number(d.value.toString().replaceAll(' ', '').split('/')[1]),
      weightDifference: d.weightDifference,
      modifiedBy: d.modifiedBy,
    }))
}
export const getNewBmiCondition = (bmi: number) => {
  if (!bmi) {
    return 'warning6'
  } else if (bmi < 18.5) {
    return 'warning1'
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    return 'good'
  } else if (bmi >= 25 && bmi <= 29.9) {
    return 'warning2'
  } else if (bmi >= 30 && bmi <= 34.9) {
    return 'warning3'
  } else if (bmi >= 35 && bmi <= 39.9) {
    return 'warning4'
  } else if (bmi > 40) {
    return 'warning5'
  } else {
    return 'no-action-needed'
  }
}

export const egfrLabelMapping = {
  good: 'CKD 2',
  warning: 'CKD Stage 3a',
  warning1: 'CKD Stage 3b',
  warning2: 'CKD Stage 4 (Non-immediate)',
  'need-action': 'CKD Stage 5 (Urgent)',
}

export const bmiColorCoding = {
  warning1: 'bg-surface-warning',
  good: 'bg-light-mint',
  warning2: 'bg-surface-warning',
  warning3: 'bg-formInputError',
  warning4: 'bg-formInputError',
  warning5: 'bg-formInputError',
  warning6: 'bg-white',
  'no-action-needed': 'bg-light-mint',
}
export const bmiLabelMapping = {
  warning1: 'Underweight',
  good: 'Normal',
  warning2: 'Overweight',
  warning3: 'Obese',
  warning4: 'Severly Obese',
  warning5: 'Morbidly Obsese',
  'no-action-needed': 'No Action ! Needed',
}

export const egfrColorCoding = {
  good: 'bg-light-mint',
  warning: 'bg-surface-warning',
  warning1: 'bg-surface-warning',
  warning2: 'bg-formInputError',
  'need-action': 'bg-formInputError',
}

export const getA1cCondition = (val: number) => {
  if (val <= 7) return 'good'
  if (val <= 8) return 'warning'
  if (val <= 10) return 'warning1'
  return 'need-action'
}

export const a1cLabelMapping = {
  good: 'Controlled',
  warning: 'Elevated',
  warning1: 'Un-Controlled',
  'need-action': 'Immediate',
}

export const weightLabelMapping = {
  warning1: 'Immediate',
  warning2: 'Need-action',
  good: 'weight gain or weight loss',
  warning: 'N/A',
}

// export const a1cColorCoding = {
//   good: 'bg-light-mint',
//   warning: 'bg-surface-warning',
//   warning1: 'bg-formInputError',
//   warning2: 'bg-formInputError',
//   'need-action': 'bg-critical-secondary',
// }

export const getWeightCondition = (val: number | null | undefined) => {
  if (val == null) return 'warning'
  if (val >= 5) return 'warning2'
  if (val >= 3) return 'warning1'
  return 'good'
}

export const WeightColorCoding = {
  warning1: 'bg-surface-warning',
  warning2: 'bg-formInputError',
  good: 'bg-light-mint',
  warning: 'bg-light-mint',
}

export const getBpCondition = (val: string) => {
  const [a, b] = val.toString().split('/')
  const systolic = Number(a)
  const diastolic = Number(b)

  if (isNaN(systolic)) return 'need-action'
  if (isNaN(diastolic)) return 'need-action'

  let systolicCondition = 'warning',
    diastolicCondition = 'warning'

  if (systolic <= 89 || systolic >= 141) systolicCondition = 'need-action'
  if (systolic >= 100 && systolic <= 130) systolicCondition = 'good'

  if (diastolic <= 59 || diastolic >= 91) diastolicCondition = 'need-action'
  if (diastolic >= 65 && diastolic <= 80) diastolicCondition = 'good'

  if (systolicCondition == 'need-action' || diastolicCondition == 'need-action')
    return 'need-action'

  if (systolicCondition == 'warning' || diastolicCondition == 'warning')
    return 'warning'

  return 'good'
}

export const getNewBpCondition = (val: string) => {
  if (!val) return 'warning'
  const [a, b] = val.toString().replace(/\s+/g, '').split('/')
  const systolic = Number(a)
  const diastolic = Number(b)

  if (systolic <= 120 && diastolic <= 80) return 'good'
  if (systolic <= 129 && diastolic <= 80) return 'warning'
  if (systolic >= 180 || diastolic >= 120) return 'need-action'
  if (systolic >= 140 || diastolic >= 90) return 'warning2'
  return 'warning1'
}

export const bpLabelMapping = {
  good: 'Normal',
  warning: 'Elevated',
  warning1: 'Hypertension 1',
  warning2: 'Hypertension 2',
  'need-action': 'Hypertensive',
}

export const getBpSysCondition = (val: number) => {
  if (isNaN(val)) return 'need-action'

  if (val <= 120) return 'good'
  if (val <= 129) return 'warning'
  if (val <= 139) return 'warning1'
  if (val >= 180) return 'need-action'

  return 'warning2'
}

export const getBpDiaCondition = (val: number) => {
  if (isNaN(val)) return 'need-action'

  if (val <= 80) return 'good'
  if (val <= 89) return 'warning1'
  if (val >= 120) return 'need-action'

  return 'warning2'
}

export const parse12hFormatTime = (time: string) => {
  if (time) {
    const hour = Number(time.substring(0, 2))
    const minute = time.substring(3, 5)

    if (hour < 11) return `${time} AM`

    const rest = hour - 12
    if (hour > 12 && rest < 10) return `0${rest}:${minute} PM`

    if (hour > 12 && rest >= 10) return `${rest}:${minute} PM`

    return `${hour}:${minute} PM`
  }
}

export const encrypt = (salt: string, text: string) => {
  const textToChars = (text: string) =>
    text.split('').map((c) => c.charCodeAt(0))
  const byteHex = (n: number) => {
    const str = '0' + Number(n).toString(16)
    return str.substring(str.length - 2)
  }
  const applySaltToChar = (code: any) =>
    textToChars(salt).reduce((a, b) => a ^ b, code)

  return text
    .split('')
    .map(textToChars)
    .map(applySaltToChar)
    .map(byteHex)
    .join('')
}

export const decrypt = (salt: string, encoded: string) => {
  // if (!encoded || !encoded.match(/.{1,2}/g)) return ''

  const textToChars = (text: string) =>
    text.split('').map((c) => c.charCodeAt(0))
  const applySaltToChar = (code: number) =>
    textToChars(salt).reduce((a, b) => a ^ b, code)
  return encoded
    .match(/.{1,2}/g)
    ?.map((hex) => parseInt(hex, 16))
    .map(applySaltToChar)
    .map((charCode) => String.fromCharCode(charCode))
    .join('')
}

export const sfUrl = {
  biometric: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Biometrics__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  admission: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Admissions__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  visit: (jobId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/sked__Job__c/${jobId}/view`,
  patient: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/view`,
  allTasks: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/runtime_sales_activities/activityViewAll.app?parentRecordId=${patientId}`,
  task: (taskId: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Task/${taskId}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  gaps: (id: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/CareGap/${id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  allergies: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Allergy_Intolerance_Patients/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  medication: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList&force__recordId=${patientId}&ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview&uid=1761570654627`,
  allVisit: () =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/o/sked__Job__c/list?filterName=00B8Z00000G2KaMUAV`,
  cmrDocument: (docId: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Comprehensive_Medication_Review__c/${docId}/related/AttachedContentDocuments/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  carePlan: (patientId: string, carePlanId?: string) => {
    if (!carePlanId)
      return `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Care_Plans__r/view`
    else
      return `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Care_Plan__c/${carePlanId}/view`
  },
  clinicalIntervention: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Case_Rounds__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  newClinicalIntervention: (goalAssignmentId: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/GoalAssignment/${goalAssignmentId}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  socialDeterminant: (Id: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/CareBarrier/${Id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview `,
  socialDeterminantReferral: (Id: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Referrals__c/${Id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview `,
  pathwayGoals: (Id: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/GoalAssignment/${Id}/view?ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview`,
  admissionHistory: (Id: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Admission__c/${Id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  assessmentUrl: (patientId: string, questionSetId?: string) =>
    `${
      process.env.NEXT_PUBLIC_ASSESSMENT_ENCOUNTER_URL
    }?patient_id=${patientId}${
      questionSetId ? `&questionSetId=${questionSetId}` : ''
    }`,
  followUpAssessmentUrl: (patientId: string, questionSetId?: string) =>
    `${
      process.env.NEXT_PUBLIC_ASSESSMENT_ENCOUNTER_URL
    }?patient_id=${patientId}&${
      questionSetId ? `&questionSetId=${'0lBO30000000ECfMAM'}` : ''
    }`,
  buildAthenaDeeplink: (athenaID: string, athenaDepartment: string) =>
    `https://athenanet.athenahealth.com/1/1/login/startoidc.esp?IDP=${
      process.env.NEXT_PUBLIC_ATHENA_HUB_OKTA_ID
    }&DEEPLINK=1&DEPARTMENTID=${athenaDepartment || '14'}&TARGETURL=%2F${
      process.env.NEXT_PUBLIC_ATHENA_CONTEXT_ID
    }%2F1%2Fclinicals%2Fcharttabs.esp%3FPATIENTID%3D${athenaID}`,
  carePlanHistory: (patientId: string) => {
    return `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/ProcessSteps/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`
  },
  athenaOrderDeeplink: (Id: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Athena_Orders__c/${Id}/view`,
  biometricDetail: (id: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Biometrics__c/${id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  consentBanner: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Consents__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
  clinicianSafetyLevel: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList18&force__recordId=${patientId}&ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview&uid=1743153126512`,
  clinicianSafetyNote: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList16&force__recordId=${patientId}&ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview&uid=1743153338516`,
  clinicalNote: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_COMMUNITY_BASE_URL}/Assessments/s/clinical-note?patient_id=${patientId}`,
  reviewMedication: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList&force__recordId=${patientId}&ws=%2Flightning%2Fr%2FAccount%2F0014y00002PuFuuAAF%2Fview&uid=1747232999307`,
  obtainConsent: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Account/${patientId}/related/Consents__r/view?ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview`,
  patientClinicalIntervention: (patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList21&force__recordId=${patientId}&ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview&uid=1749561293896`,
  careGoalsAssessment: (assessmentId: string, patientId: string) =>
    `${process.env.NEXT_PUBLIC_SF_BASE_URL}/lightning/r/Assessment/${assessmentId}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
}
export const VARIAN_CLASSIFICATION: {
  [key: string]: 'success' | 'warning' | 'danger'
} = {
  good: 'success',
  warning: 'warning',
  'need-action': 'danger',
}

export const BP_STATUS_CLASSIFICATION = {
  good: 'Normal',
  warning: 'Pre Hypertension',
  'need-action': 'Hypertension',
}

export const STATUS_CLASSIFICATION = {
  good: 'Normal',
  warning: 'Pre Critical',
  'need-action': 'Critical',
}

export const featureFlag = (flag: string, explicit = false) => {
  if (
    !explicit &&
    (process.env.APP_ENV != 'production' ||
      process.env.NEXT_PUBLIC_APP_ENV != 'production')
  ) {
    return true
  }

  return ['true', '1', 'True', 'TRUE', true, 1].includes(
    process.env?.[flag] || 'false'
  )
}

export const summaryText = (text: string) => {
  return text
    .replace(/^"(.*)"$/, '$1')
    .replace(/^'(.*)'$/, '$1')
    .replace(/^`(.*)`$/, '$1')
}

export const getDiff = (date1: Date | null, date2: Date | null) => {
  if (!date1 || !date2) {
    return 'N/A'
  }

  let days = Math.abs(differenceInCalendarDays(date1, date2))
  // const years = Math.floor(days / 365)
  // if (years > 0) days = days % 365
  // const months = Math.floor(days / 30)
  // if (months > 0) days = days % 30
  // const weeks = Math.floor(days / 7)
  // if (weeks > 0) days = days % 7
  if (isNaN(days)) return 'N/A'
  return `${Intl.NumberFormat('US').format(days)} ${
    days > 1 ? `days ` : 'day'
  } ago`
}

// export const getUAcrCondition = (val: number) => {
//   // if (modifiedBy !== 'system') return 'skip'

//   if (val < 30) return 'good'
//   if (val < 300) return 'warning'

//   return 'need-action'
// }

// export const uAcrLabelMapping = {
//   good: 'Normal',
//   warning: 'Moderately Increased',
//   'need-action': 'Severely increased',
//   skip: '',
// }
// export const uAcrColorCoding = {
//   good: 'bg-light-mint',
//   warning: 'bg-surface-warning',
//   'need-action': 'bg-critical-secondary',
//   skip: '-',
// }

export const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '')
}

export const debounce = (_callback: Function, _delay: number) => {
  let timer: NodeJS.Timeout
  return function (this: any, ...args: any[]) {
    clearTimeout(timer)
    timer = setTimeout(() => {
      _callback.apply(this, args)
    }, _delay)
  }
}

export const LabsBIOMETRIC_FIELDS: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
}[] = resloveValidation([
  ...biometricResultsCompactViewFields,
  ...biometricResultsChemistryFields,
  ...biometricResultsCompleteBloodCountFields,
  ...biometricResultsLipidsFields,
  ...biometricResultsUrineFields,
  ...biometricResultsPreventativeFields,
  ...biometricResultsAnemiaFields,
  ...biometricResultsCardiacFields,
  ...biometricResultsCoagulationFields,
  ...biometricResultsDrugDosingFields,
  ...biometricResultsEndocrineFields,
  ...biometricResultsCardiologyImagingFields,
  ...biometricResultsMicroFields,
  ...biometricResultsPulmonarySpirometryFields,
  ...biometricResultsPulmonaryFunctionFields,
  ...biometricResultsPreventativeImagingFields,
])
export const VitalsBIOMETRIC_FIELDS: {
  label: string
  key: keyof VitalsBiometricData['values']
  unit?: string
  decimal?: number
}[] = [
  // { label: 'Height Inches', key: 'Height_Inches__c' },
  // { label: 'Height Feet', key: 'Height_Feet__c' },
  { label: 'Blood Pressure', key: 'BP__c' },
  { label: 'Location', key: 'Location__c' },
  { label: 'Position', key: 'Position__c' },
  { label: 'Cuff Size', key: 'Cuff_Size__c' },
  { label: 'Blood Pressure Time', key: 'Date_Time_BP_Taken__c' },
  { label: 'Pulse', key: 'Pulse__c' },
  { label: 'Temperature (Fahrenheit)', key: 'Temperature_Fahrenheit__c' },
  { label: 'O2 sat', key: 'O2_Sat__c' },
  { label: 'Respiratory Rate', key: 'Respiratory_Rate__c' },
  { label: 'Height', key: 'Height_Feet_Inches__c' },
  { label: 'Weight', key: 'Weight__c', decimal: 1 },
  { label: 'BMI', key: 'BMI__c' },
  { label: 'Pain Scale', key: 'Pain_Scale_Assessment_1_10__c' },
  {
    label: 'Unable to obtain Blood Pressure',
    key: 'Unable_to_Obtain_Blood_Pressure__c',
  },
  {
    label: 'Unable to obtain Blood Pressure Reason',
    key: 'Reason_Unable_to_Obtain_Blood_Pressure__c',
  },
  // { label: 'Temperature (Fahrenheit)', key: 'Temperature_Fahrenheit__c' },
  // { label: 'Systolic BP', key: 'Blood_Pressure_Systolic__c' },
  // { label: 'Diastolic BP', key: 'Blood_Pressure_Diastolic__c' },
]
export const removeDuplicateFields = (
  fields: {
    label: string
    key: keyof BiometricData['values'] | keyof VitalsBiometricData['values']
    unit?: string
    decimal?: number
    type?: string
    options?: string[]
    validation?: any
    category?: string
  }[]
) => {
  return fields.reduce(
    (acc, field) => {
      if (acc.find((f) => f.key === field.key)) return acc
      return [...acc, field]
    },
    [] as typeof fields
  )
}
export const labsBioMetricSelection: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
}[] = [
  { label: 'eGFR', key: 'eGFRN__c', unit: ' mL/min/1.73' },
  {
    label: 'Creatinine in Serum Plasma (SCr)',
    key: 'CreatinineN__c',
    unit: ' mg/dL',
    decimal: 2,
  },
  { label: 'Potassium', key: 'PotassiumN__c', unit: ' mmol/L', decimal: 1 },
  { label: 'Bicarbonate (CO2)', key: 'BicarbonateN__c', unit: ' mmol/L' },
  {
    label: 'Albumin (Serum)',
    key: 'Albumin_Serum__c',
    unit: ' g/dL',
    decimal: 1,
  },
  { label: 'Vitamin D3 (25-OH)', key: 'Vitamin_D3__c', unit: ' ng/mL' },
  {
    label: 'Parathyroid Hormone (PTH), Intact',
    key: 'Parathyrin__c',
    unit: ' pg/mL',
  },
  {
    label: 'Albumin/Creatinine Ratio, Urine (uACR)',
    key: 'Albumin_Creatinine_Ratio_Urine__c',
    unit: ' mg/g',
  },
  {
    label: 'Hemoglobin A1c (A1c)',
    key: 'HbA1cN__c',
    unit: '% mg/dL',
    decimal: 1,
  },
  { label: 'Glucose', key: 'GlucoseN__c', unit: ' mg/dL' },
  { label: 'LDL', key: 'LDL__c', unit: ' mg/dL' },
  { label: 'Triglycerides', key: 'Triglycerides_TG__c', unit: ' mg/dL' },
  {
    label: 'White Blood Cell (WBC) Count',
    key: 'White_Blood_Cell_Count__c',
    unit: ' x10e3/uL',
    decimal: 1,
  },
  { label: 'Hemoglobin', key: 'Hemoglobin_Hgb__c', unit: ' pg/mL', decimal: 1 },
  { label: 'Iron', key: 'Iron__c', unit: 'ug/dL' },
  { label: 'Ferritin', key: 'Ferritin__c', unit: ' ng/mL' },
  {
    label: 'Total Iron Binding Capacity (TIBC)',
    key: 'Total_Iron_binding_capacity_TIBC__c',
    unit: ' ug/dL',
  },
]
export const vitalBioMetricSelection: {
  label: string
  key: keyof VitalsBiometricData['values']
}[] = [
  { label: 'Blood Pressure', key: 'BP__c' },
  { label: 'Pulse', key: 'Pulse__c' },
  { label: 'Temperature (Fahrenheit)', key: 'Temperature_Fahrenheit__c' },
  { label: 'O2 sat', key: 'O2_Sat__c' },
  { label: 'Respiratory Rate', key: 'Respiratory_Rate__c' },
  { label: 'Height', key: 'Height_Feet_Inches__c' },
  { label: 'Weight', key: 'Weight__c' },
  { label: 'BMI', key: 'BMI__c' },
]

export const addIdToLabsFields = (
  fields: typeof labsBioMetricSelection
): ((typeof labsBioMetricSelection)[number] & { id: string })[] => {
  return fields.map((field) => ({
    ...field,
    id: field.key,
  }))
}
export const addIdToVitalsFields = (
  fields: typeof vitalBioMetricSelection
): ((typeof vitalBioMetricSelection)[number] & { id: string })[] => {
  return fields.map((field) => ({
    ...field,
    id: field.key,
  }))
}
export const labsFieldsWithId = addIdToLabsFields(labsBioMetricSelection)
export const vitalsFieldsWithId = addIdToVitalsFields(vitalBioMetricSelection)
export const allLabsAndVitals = [
  ...labsFieldsWithId.map(({ label, key, unit, decimal, id }) => ({
    id,
    name: label,
    key,
    unit: unit ?? '',
    decimal: decimal ?? 1,
  })),
  ...vitalsFieldsWithId
    .filter(({ key }) => key !== 'Height_Feet_Inches__c')
    .map(({ label, key, id }) => ({
      id,
      name: label,
      key,
      unit: '',
      decimal: 1,
    })),
]

// Function to get latest values for each field

export const getLatestBiometricValues = (data: BiometricLabsData[]) => {
  if (!data || data.length === 0) return { values: {}, lastUpdates: {} }

  const validData = (data ?? [])
    .filter(
      (record) =>
        record.date &&
        record.values.CreatedDate &&
        new Date(record.date).toString() !== 'Invalid Date' &&
        new Date(record.values.CreatedDate).toString() !== 'Invalid Date'
    )
    .map((d) => ({
      ...d,
      dateParsed: new Date(d.date + 'T00:00:00Z'),
      createdDateParsed: new Date(d.values.CreatedDate),
    }))

  const allFields = new Set<string>()
  validData.forEach((record) => {
    Object.keys(record.values).forEach((field) => {
      allFields.add(field)
    })
  })

  const latestValues: Record<string, string> = {}
  const lastUpdates: Record<string, string> = {}
  const latestDates: Record<string, Date> = {}

  allFields.forEach((field) => {
    if (field === 'CreatedDate') return
    const recordsWithValue = validData.filter((record) => {
      const value = (record.values as Record<string, string>)[field]?.trim()
      return (
        value &&
        !(field === 'BP__c' && value === '/') &&
        !(field === 'Height_Feet_Inches__c' && value === `0'0\"`)
      )
    })

    if (recordsWithValue.length === 0) return
    const latestRecord = recordsWithValue.sort(
      (a, b) =>
        b.dateParsed.getTime() - a.dateParsed.getTime() ||
        b.createdDateParsed.getTime() - a.createdDateParsed.getTime()
    )[0]
    if (latestRecord) {
      latestValues[field] = (latestRecord.values as Record<string, string>)[
        field
      ]
      latestDates[field] = latestRecord.dateParsed
      lastUpdates[field] = format(
        toZonedTime(latestRecord.dateParsed, 'UTC'),
        'MM/dd/yy'
      )
    }
  })

  return { values: latestValues, lastUpdates }
}

export const getLabsCondition = (key: string, value: any) => {
  const numericValue = Number(value)
  let dynamicClass = ''
  let state: 'same' | 'increase' | 'decrease' = 'same'
  let condition:
    | 'good'
    | 'warning'
    | 'warning1'
    | 'warning2'
    | 'need-action'
    | 'skip' = 'skip'

  const labsCondition: Record<
    string,
    (val: number) => {
      dynamicClass: string
      state: typeof state
      condition: typeof condition
    }
  > = {
    eGFR__c: (val) => ({
      dynamicClass: val ? egfrColorCoding[getGfrCondition(val)] || '' : '',
      state: 'same',
      condition: 'skip',
    }),
  }

  return labsCondition[key]
    ? labsCondition[key](numericValue)
    : { dynamicClass, state, condition }
}

export const getVitalsCondition = (key: string, value: any) => {
  let dynamicClass = ''
  let state: 'same' | 'increase' | 'decrease' = 'same'
  let condition:
    | 'good'
    | 'warning'
    | 'warning1'
    | 'warning2'
    | 'need-action'
    | 'skip'
    | undefined = 'skip'
  let displayValue: React.ReactNode = value

  const vitalsCondition: Record<
    string,
    (val: any) => {
      dynamicClass: string
      state: typeof state
      condition: typeof condition
      displayValue: React.ReactNode
    }
  > = {
    BP__c: (val) => {
      const formattedValue = val.trim() === '/' ? '' : val
      return {
        dynamicClass: '',
        state: 'same',
        condition: getNewBpCondition(formattedValue),
        displayValue: formattedValue || '',
      }
    },
    Height_Feet_Inches__c: (val) => ({
      dynamicClass: '',
      state: 'same',
      condition: 'skip',
      displayValue: val === `0'0\"` ? '' : val,
    }),
    Weight__c: (val) => {
      const num = parseFloat(val)
      const firstDecimal = Math.floor((num % 1) * 10)
      const roundedValue = Math.round(num)
      return {
        dynamicClass: '',
        state: 'same',
        condition: 'skip',
        displayValue: roundedValue,
      }
    },
    BMI__c: (val) => ({
      dynamicClass: '',
      state: 'same',
      condition: 'skip',
      displayValue: val === '0' ? '' : val,
    }),
  }
  const defaultCase = {
    dynamicClass,
    state,
    condition,
    displayValue,
  }

  return vitalsCondition[key] ? vitalsCondition[key](value) : defaultCase
}
export const extractDate = (date: string) => {
  const [year, month, day] = date.split('-')
  return { year, month, day }
}

export const toUSDateFormat = (date: string) => {
  if (!date) return ''
  const [year, month, day] = date.split('-')
  return `${month}/${day}/${year}`
}

export const biometricLabsForm: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
}[] = [
  ...biometricResultsChemistryFields,
  ...biometricResultsCompleteBloodCountFields,
  ...biometricResultsLipidsFields,
  ...biometricResultsUrineFields,
  ...biometricResultsPreventativeFields,
  ...biometricResultsAnemiaFields,
  ...biometricResultsCardiacFields,
  ...biometricResultsCoagulationFields,
  ...biometricResultsDrugDosingFields,
  ...biometricResultsEndocrineFields,
  ...biometricResultsCardiologyImagingFields,
  ...biometricResultsMicroFields,
  ...biometricResultsPulmonarySpirometryFields,
  ...biometricResultsPulmonaryFunctionFields,
  ...biometricResultsPreventativeImagingFields,
]

export const buildOptions = (options: string[]) => {
  return options.map((option) => ({
    id: option,
    name: option,
  }))
}

export const getLatestFiveEntries = (data: ITrendData[] = []) => {
  return (
    (data ?? [])
      .filter(
        (item) =>
          item.date &&
          item.date !== '' &&
          item.value &&
          item.value.trim() !== '/' &&
          item.value.trim() !== `0'0\"`
      )
      .sort(
        (a: any, b: any) =>
          new Date(b.date).getTime() - new Date(a.date).getTime() ||
          new Date(b?.CreatedDate).getTime() -
            new Date(a?.CreatedDate).getTime()
      )
      // .filter((item, idx, data) => {
      //   if (data.findIndex((i) => i.date === item.date) === idx) {
      //     return true
      //   }
      //   return false
      // })
      .slice(0, 5)
      .map((d) => ({
        ...d,
        date: d.date.split(' ')[0],
      }))
  )
}

export const buildMedicationPayload = (
  data: MedicationPayload,
  clinicianId: string
) => {
  const today = format(new Date(), 'yyyy-MM-dd')
  return {
    patientId: data.patientSFId,
    //medRequestStatements:
    medicationRequest: {
      clinicianId,
      medRequest: {
        claimId: data.medRequestClaimId || '', //blank if not exist
        medRequestSFId: data.medRequestSFId || null, // fill if claim id blank or blank if brand new med
        initialFillDuration:
          data.medStatement.medicationRequest?.initialFillDuration || null,
        fillDate: data.medStatement.fillDate || '',
        customMedication: data.customMedication || false,
        customMedicationId: data.customMedicationId,
        gpi14Code: data.gpi14Code,
        sourceSystem: data.medStatement.sourceSystem,
        medicationName:
          data.medStatement.medication?.name ||
          (data.medStatement as unknown as Medication).name,
        medReqNDC: data.medReqNDC || '',
        pharmBDIndicator:
          data.medStatement.medicationRequest?.pharmBDIndicator || '',
        pharmName: data.medStatement.medicationRequest?.pharmacyName || '',
        pharmNPI: data.medStatement.medicationRequest?.npi || '',
        pharmAddress:
          data.medStatement.medicationRequest?.pharmacyAddress || '',
        prescriber: data.medStatement.medicationRequest?.prescriber || '',
        prescribingProviderNPI:
          data.medStatement.medicationRequest?.prescribingProviderNpi || '-1',
        prescriptionDate:
          data.medStatement.medicationRequest?.presriptionDate || '',
        rxnormCode: data.rxnormCode,
        status: data.status,
        patientSFId: data.patientSFId,
        initialFillQuantity:
          data.medStatement.medicationRequest?.initialFillQuantity || null,
        claimReversed: false,
        athenaEncounterId: data.encounterId || null,
      },
      medStatements: [
        {
          claimId: data.claimId || '', //blank if not exist
          medStatementSFId: data.medStatementSFId || null, // fill if claim id blank or blank if brand new med
          medRequestSFId: data.medRequestSFId || null, // fill if claim id blank or blank if brand new med
          daysSupply: data.medStatement.daysSupply || null,
          fillDate: data.medStatement.fillDate || '',
          gpi14Code: data.gpi14Code,
          sourceSystem: data.medStatement.sourceSystem,
          medStmntNDC: data.medStmntNDC || '',
          patientPaidAmt: data.medStatement.patientPaidAmount,
          pharmName: data.medStatement.pharmacyName || '',
          prescriberProviderAddress1:
            data.medStatement.prescriberProviderAddress1 || '',
          prescriberProviderAddress2:
            data.medStatement.prescriberProviderAddress2 || '',
          prescriberProviderCity:
            data.medStatement.prescriberProviderCity || '',
          prescriber: data.medStatement.prescriber || '',
          prescriberProviderState:
            data.medStatement.prescriberProviderState || '',
          prescriberProviderZip: data.medStatement.prescriberProviderZip || '',
          rxnormCode: data.rxnormCode,
          patientSFId: data.patientSFId,
          status: data.status,
          quantity: data.medStatement.quantity || null,
          pharmClaims: data.medStatement.pharmacyClaims,
          claimReversed: false,
          unit: data.unit,
          syncWithPatient360:
            data.medStatement.isValidMedId && data.status == 'ACTIVE',
          athenaEncounterId: data.encounterId || null,
          sig: data?.sig || null,
          stopReason: data?.stopReason || null,
          stopDate: data?.stopDate || null,
          medicationDescription: data?.medicationDescription || null,
          customMedication: data.customMedication || false,
        },
      ],
      patientMedicationDosages: [
        {
          claimId: data.claimId || '', //blank if not exist
          pmdSFId: data.pmdSFId || null, // fill if claim id blank or blank if brand new med
          medRequestSFId: data.medRequestSFId || null, // fill if claim id blank or blank if brand new med
          medStatementSFId: data.medStatementSFId || null, // fill if claim id blank or blank if brand new med
          patientSFId: data.patientSFId,
          dose: data.dose,
          route: data.route,
          howOften: data.howOften,
          useInstructions: data.useInstructions,
          timesOfDay: data.timesOfDay,
          patientInstruction: data.patientInstruction,
          comments: data.comments,
          unit: data.unit,
          monitoringProvider: null,
          status: data.status,
          lastModifiedByUserSFId: clinicianId,
          lastModifiedByName: data.lastModifiedByName,
          datetimeLastModifiedByUser: formatInTimeZone(
            new Date(),
            'UTC',
            'yyyy-MM-dd HH:mm:ssxx'
          ),
          pharmClaims: data.medStatement.pharmacyClaims || true,
          claimReversed: false,
          syncWithPatient360:
            data.medStatement.isValidMedId && data.status == 'ACTIVE',
          athenaEncounterId: data.encounterId || null,
          medicationDescription: data.medicationDescription || null,
          customMedication: data.customMedication || false,
          stopReason: data?.stopReason || null,
          stopDate: data?.stopDate || null,
        },
      ],
    },
  }
}

export const transformMedicationPayloadFromSF = (
  med: MedicationStatement,
  patientId: string,
  clinician: SignedInUser,
  encounterId: string | null = null,
  medicationData: Medication | null = null
) => {
  return {
    medicationRequest: {
      clinicianId: clinician.id,
      medRequest: {
        claimId: med.medicationRequest?.claimId || '', //blank if not exist
        medRequestSFId: med.medicationRequest?.id || null, // fill if claim id blank or blank if brand new med
        initialFillDuration: med.medicationRequest?.initialFillDuration || null,
        fillDate: med.fillDate,
        gpi14Code: med.medication?.gpi14Code,
        customMedication: med.medication?.customMedication || false,
        customMedicationId:
          med.id ||
          new Date().getTime().toString() + med.medication?.rxNormCode,
        sourceSystem: med.sourceSystem,
        medReqNDC: med.medicationRequest?.ndc || '',
        pharmBDIndicator: med.medicationRequest?.pharmBDIndicator || '',
        pharmName: med.medicationRequest?.pharmacyName || '',
        pharmNPI: med.medicationRequest?.npi || '',
        pharmAddress: med.medicationRequest?.pharmacyAddress || '',
        prescriber: med.medicationRequest?.prescriber || '',
        prescribingProviderNPI:
          med.medicationRequest?.prescribingProviderNpi || '-1',
        prescriptionDate: med.medicationRequest?.presriptionDate || '',
        rxnormCode: med.medication?.rxNormCode || '',
        status: med.status,
        patientSFId: patientId,
        initialFillQuantity: med.medicationRequest?.initialFillQuantity || null,
        claimReversed: med.claimReversed || false, // todo
        athenaEncounterId: encounterId || null,
      },
      medStatements: [
        {
          claimId: med.claimId || '', //blank if not exist
          medStatementSFId: med.id || null, // fill if claim id blank or blank if brand new med
          medRequestSFId: med.medicationRequest?.id || null, // fill if claim id blank or blank if brand new med
          daysSupply: med.daysSupply || null,
          fillDate: med.fillDate,
          gpi14Code: med.medication?.gpi14Code,
          sourceSystem: med.sourceSystem,
          medStmntNDC: med.ndc || '',
          patientPaidAmt: med.patientPaidAmount,
          pharmName: med.pharmacyName || '',
          prescriberProviderAddress1: med.prescriberProviderAddress1 || '',
          prescriberProviderAddress2: med.prescriberProviderAddress2 || '',
          prescriberProviderCity: med.prescriberProviderCity || '',
          prescriber: med.prescriber || '',
          prescriberProviderState: med.prescriberProviderState || '',
          prescriberProviderZip: med.prescriberProviderZip || '',
          rxnormCode: med.medication?.rxNormCode || '',
          patientSFId: patientId,
          status: med.status,
          quantity: med.quantity || null,
          pharmClaims: med.pharmacyClaims,
          claimReversed: med.claimReversed || false, // todo
          unit:
            medicationData?.doseForm ||
            med.medicationDosage?.unit ||
            'Not Known',
          syncWithPatient360: med.isValidMedId && med.status == 'ACTIVE',
          athenaEncounterId: encounterId || null,
          medicationDescription: med.medicationDescription || null,
          customMedication: med.medication?.customMedication || false,
          stopReason: med?.stopReason || null,
          stopDate: med?.stopDate || null,
        },
      ],
      patientMedicationDosages: [
        {
          claimId: med.claimId || '', //blank if not exist
          pmdSFId: med.medicationDosage?.id || null, // fill if claim id blank or blank if brand new med
          medRequestSFId: med.medicationRequest?.id || null, // fill if claim id blank or blank if brand new med
          medStatementSFId: med.id || null, // fill if claim id blank or blank if brand new med
          patientSFId: patientId,
          dose: med.medicationDosage?.dose,
          route:
            medicationData?.route || med.medicationDosage?.route || 'Not Known',
          howOften: med.medicationDosage?.howOften,
          useInstructions: med.medicationDosage?.useInstructions,
          timesOfDay: med.medicationDosage?.timeOfDay,
          patientInstruction: med.medicationDosage?.patientInstruction,
          comments: med.medicationDosage?.comments,
          unit:
            medicationData?.doseForm ||
            med.medicationDosage?.unit ||
            'Not Known',
          monitoringProvider: med.medicationDosage?.monitoringProvider || null,
          status: med.status,
          lastModifiedByUserSFId: clinician.id,
          lastModifiedByName: clinician.name,
          datetimeLastModifiedByUser: formatInTimeZone(
            new Date(),
            'UTC',
            'yyyy-MM-dd HH:mm:ssxx'
          ),
          pharmClaims: med.pharmacyClaims || true,
          claimReversed: med.claimReversed || false,
          syncWithPatient360: med.isValidMedId && med.status == 'ACTIVE',
          athenaEncounterId: encounterId || null,
          medicationDescription: med.medicationDescription || null,
          customMedication: med.medication?.customMedication || false,
          stopReason: med?.stopReason || null,
          stopDate: med?.stopDate || null,
        },
      ],
    },
  }
}

export function parseHeightToInches(heightStr: string) {
  const regex = /(\d+)'(\d+)"/
  const match = heightStr.match(regex)

  if (match) {
    const feet = parseInt(match[1], 10)
    const inches = parseInt(match[2], 10)
    return feet * 12 + inches
  }
  return 0
}

export const reconcileMedication = (
  medications: MedicationStatement[],
  redisMed: any,
  filterStatus: string[] = ['ACTIVE']
): MedicationStatement[] => {
  if (redisMed && redisMed.length !== 0) {
    const newMedications: MedicationStatement[] = []
    const setIds = new Set(
      redisMed.map((med: any) => med.medRequest.rxnormCode)
    )
    redisMed.forEach((med: any) => {
      newMedications.push({
        newlyCreated: !med.medStatements[0].medStatementSFId,
        newlyUpdated: !!med.medStatements[0].medStatementSFId,
        readonly: !med.medRequest.rxnormCode,
        ...med.medStatements[0],
        isValidMedId: med.medStatements[0].syncWithPatient360,
        medicationDosage: {
          ...med.patientMedicationDosages[0],
          lastModifiedDate:
            med.patientMedicationDosages[0].datetimeLastModifiedByUser,
          lastModifiedByName:
            med.patientMedicationDosages[0].lastModifiedByName,
        } as unknown as PatientMedicationDosage,
        medication: {
          id: '',
          gpi14Code: med.medRequest.gpi14Code,
          brandNameAlternative: '',
          name: med.medRequest.medicationName,
          rxNormCode: med.medRequest.rxnormCode,
          customMedication: med.medRequest.customMedication || false,
        },
        medicationRequest: {
          id: '',
          ...med.medRequest,
        } as unknown as MedicationRequest,
      } as unknown as MedicationStatement)
    })

    medications.unshift(...newMedications)
  }
  const rxNormCodeSet = new Map<string, number>()
  medications?.forEach((e) => {
    rxNormCodeSet.set(
      e.medication?.rxNormCode || 'null',
      (rxNormCodeSet.get(e.medication?.rxNormCode || 'null') || 0) + 1
    )
  })
  return medications
    .filter((e) => filterStatus.length === 0 || filterStatus.includes(e.status))

    .map((med) => {
      const medStatement = redisMed.find(
        (e: any) => e.medStatements[0].rxnormCode === med.medication?.rxNormCode
      )?.medStatements[0]
      const medRequest = redisMed.find(
        (e: any) => e.medStatements[0].rxnormCode === med.medication?.rxNormCode
      )?.medRequest
      const patientMedicationDosages = redisMed.find(
        (e: any) => e.medStatements[0].rxnormCode === med.medication?.rxNormCode
      )?.patientMedicationDosages[0]

      if (!!medStatement && !!patientMedicationDosages && !!medRequest) {
        return {
          ...med,
          medicationDosage: {
            ...med.medicationDosage,
            dose: patientMedicationDosages.dose,
            route: patientMedicationDosages.route,
            howOften: patientMedicationDosages.howOften,
            useInstructions: patientMedicationDosages.useInstructions,
            timesOfDay: patientMedicationDosages.timesOfDay,
            patientInstruction: patientMedicationDosages.patientInstruction,
            comments: patientMedicationDosages.comments,
            form: patientMedicationDosages.form,
            lastModifiedDate:
              patientMedicationDosages.datetimeLastModifiedByUser,
            lastModifiedByName: patientMedicationDosages.lastModifiedByName,
          },
          medicationRequest: {
            ...med.medicationRequest,
            id: medStatement.medRequestSFId,
            claimId: medStatement.claimId,
            status: medStatement.status,
          } as unknown as MedicationRequest,
          medication: {
            id: '',
            gpi14Code: medRequest.gpi14Code,
            brandNameAlternative: '',
            name: medRequest.medication || medRequest.medicationName,
            rxNormCode: medRequest.rxnormCode,
          } as unknown as Medication,
          status: medStatement.status,
        } as unknown as MedicationStatement
      }
      return med
    })
    .filter((e, idx, data) => {
      if (e.medication?.customMedication) return true
      if (!e.medication?.gpi14Code || e.medication?.gpi14Code === 'null') {
        const numRxNorm = rxNormCodeSet.get(e.medication?.rxNormCode || 'null')
        if (numRxNorm && numRxNorm > 1) {
          return (
            data.findIndex(
              (med) => med.medication?.rxNormCode === e.medication?.rxNormCode
            ) === idx
          )
        }
        return true
      }
      return (
        data.findIndex(
          (med) => med.medication?.gpi14Code === e.medication?.gpi14Code
        ) === idx
      )
    })
}

export const getCountRedisMedsToImport = (meds: MedicationStatement[]) => {
  let count = 0
  meds.forEach((med) => {
    if (med.newlyCreated || med.newlyUpdated) {
      count++
    }
  })
  return count
}

export const generateBasePayload = async (
  medication: MedicationStatement | Medication,
  data: any,
  sfPatientId: string,
  profile: any
) => {
  const medRes = await fetch(
    `/api/medications-search?rxNormCode=${
      (medication as MedicationStatement)?.medication?.rxNormCode ||
      (medication as Medication)!.rxNormCode
    }&limit=1000`
  )
  const medData = await medRes.json()
  const basePayload: MedicationPayload = {
    medStatementSFId: !('name' in medication) ? medication.id : null,
    medRequestSFId: (medication as MedicationStatement)?.medicationRequest?.id,
    medReqNDC: (medication as MedicationStatement)?.medicationRequest?.ndc,
    gpi14Code:
      (medication as MedicationStatement)?.medication?.gpi14Code ||
      (medication as Medication)!.gpi14Code,
    rxnormCode:
      (medication as MedicationStatement)?.medication?.rxNormCode ||
      (medication as Medication)!.rxNormCode,
    pmdSFId: (medication as MedicationStatement)?.medicationDosage?.id,
    patientSFId: sfPatientId,
    name: (medication as Medication)?.name,
    pharmClaims: (medication as MedicationStatement)?.pharmacyClaims,
    claimReversed: false,
    status: data?.status?.[0].id,
    claimId: (medication as MedicationStatement)?.claimId,
    medicationDescription: data.medicationDescription,
    dose:
      data?.dose ||
      (medication as MedicationStatement)?.medicationDosage?.dose ||
      0,
    route: medData?.[0]?.route || 'Not Known',
    howOften:
      data?.howOften?.[0].id ||
      (medication as MedicationStatement)?.medicationDosage?.howOften ||
      'Not Known',
    timesOfDay:
      data?.timesOfDay?.map((e: any) => e.id)?.join(';') ||
      (medication as MedicationStatement)?.medicationDosage?.timeOfDay,
    useInstructions:
      data?.useInstructions?.[0]?.id ||
      (medication as MedicationStatement)?.medicationDosage?.useInstructions,
    patientInstruction:
      data?.patientInstruction ||
      (medication as MedicationStatement)?.medicationDosage?.patientInstruction,
    medStmntNDC: (medication as MedicationStatement)?.medicationRequest?.ndc,
    medRequestClaimId: (medication as MedicationStatement)?.medicationRequest
      ?.claimId,
    medStatement: medication as MedicationStatement,
    unit: medData?.[0]?.doseForm || 'Not Known',
    lastModifiedByName: profile?.name || null,
    lastModifiedDate: new Date().toISOString(),
    comments: data?.comments || null,
    sig: data?.sig || (medication as MedicationStatement)?.sig || null,
    stopReason:
      data?.stopReason ||
      (medication as MedicationStatement)?.stopReason ||
      null,
    stopDate:
      data?.stopDate || (medication as MedicationStatement)?.stopDate || null,
    encounterId: data?.encounterId || null,
    customMedicationId:
      (medication as MedicationStatement)?.medication?.customMedication ||
      (medication as Medication)?.customMedication
        ? (medication as MedicationStatement)?.medicationRequest
            ?.customMedicationId ||
          new Date().getTime() +
            ((medication as MedicationStatement)?.medication?.rxNormCode ||
              (medication as Medication)!.rxNormCode)
        : null,
  }
  return basePayload
}

export const parseProgressTowardGoal = (progressText: string) => {
  if (!progressText) return []

  let entries = progressText.split(/\n/)

  return entries
    .filter((entry) => entry.trim().length > 0)
    .map((entry) => entry.trim())
}
export const generateProgressNote = (text: string, name?: string): string => {
  const now = new Date()
  const formattedDate = now.toLocaleString('en-US', {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  })
  const formattedTime = now.toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })

  return `${name ?? ''} - ${formattedDate} - ${formattedTime} : ${text}`
}

export function reorderArray(arrA: any[], arrB: string[]): any[] {
  const priorityMap = new Map(arrB.map((id, index) => [id, index]))

  return arrA.sort((a, b) => {
    const priorityA = priorityMap.get(a.id)
    const priorityB = priorityMap.get(b.id)

    if (priorityA !== undefined && priorityB !== undefined)
      return priorityA - priorityB
    if (priorityA !== undefined) return -1
    if (priorityB !== undefined) return 1
    return 0
  })
}

export const getDaysAgo = (dateString?: string | null) => {
  if (!dateString?.trim()) return ''

  const parsedDate = parseISO(dateString)
  const diff = differenceInCalendarDays(parsedDate, new Date())

  if (diff === 0) return 'today'
  if (diff > 0) return `in ${diff} day${diff === 1 ? '' : 's'}`
  return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} ago`
}

export function getDynamicYDomain(values: number[], paddingPercent = 10) {
  if (!values.length) return [0, 0]

  const min = Math.min(...values)
  const max = Math.max(...values)

  const padding = (max - min) * (paddingPercent / 100)

  const yMin = Math.floor(min - padding)
  const yMax = Math.ceil(max + padding)

  return [yMin < 0 ? 0 : yMin, yMax]
}

export function isMedicationFeatureEnabled(
  schedulingPilotUser: boolean = false
): boolean {
  return true
}

interface BaseTaskPayloadProps {
  taskId: string
  taskExtensionId: string
  status: 'Completed' | 'Not Applicable' | 'Open' | (string & {})
  additionalNotes?: string
}

export interface TaskPayload {
  taskId: string
  taskExtensionId: string
  task: Record<string, any>
  extension: Record<string, any>
}

export const convertDobAndAge = (date: Date) => {
  return `${format(date, 'MM/dd/yy')} (${Math.abs(
    differenceInYears(date, new Date())
  )}y)`
}

export const gapNameMapping: Record<string, string> = {
  'Abuse or Neglect Situation': 'Abuse and Neglect',
  'Drug Concern': 'Drug',
  'Alcohol Concern': 'Alcohol',
  'Care & Support Gaps': 'Care Support',
  'Food or Basic Needs Shortage': 'Food Shortage',
  'Health Literacy': 'Health',
  'Housing Insecurity': 'Housing',
  'Transportation Insecurity': 'Transport',
  'Utility Insecurity': 'Utility',
  'Work Insecurity': 'Work',
}

export function normalizeGapName(input: string): string {
  const trimmedInput = input.trim().toLowerCase()
  for (const [key, value] of Object.entries(gapNameMapping)) {
    if (key.toLowerCase() === trimmedInput) return value
    if (value.toLowerCase() === trimmedInput) return value
  }
  return input
}
export function sortCBOOptions(options: CBOOption[]): CBOOption[] {
  return [...options].sort((a, b) => {
    const aIsOther = a.value.toLowerCase() === 'other'
    const bIsOther = b.value.toLowerCase() === 'other'

    if (aIsOther && !bIsOther) return 1
    if (!aIsOther && bIsOther) return -1

    return a.label.localeCompare(b.label)
  })
}

const CBO_OPTIONS_COLUMN_MAP = {
  'Abuse and Neglect': 'Abuse_and_Neglect_CBO_Options__c',
  Alcohol: 'Alcohol_CBO_Options__c',
  'Behavioral Health': 'Behavioral_Health_CBO_Options__c',
  Neglect: 'Care_Support_CBO_Options__c',
  'Care Support': 'Drug_CBO_Options__c',
  Drug: 'Financial_CBO_Options__c',
  Financial: 'Food_Shortage_CBO_Options__c',
  'Food Shortage': 'Health_CBO_Options__c',
  Health: 'Housing_CBO_Options__c',
  Housing: 'Loneliness_CBO_Options__c',
  Loneliness: 'Medical_Need_CBO_Options__c',
  Pharmacy: 'Pharmacy_CBO_Options__c',
  Transport: 'Transport_CBO_Options__c',
  Utility: 'Utility_CBO_Options__c',
  Work: 'Work_CBO_Options__c',
}

interface BaseTaskPayloadProps {
  taskId: string
  taskExtensionId: string
  status: 'Completed' | 'Not Applicable' | 'Open' | (string & {})
  additionalNotes?: string
}

export interface TaskPayload {
  taskId: string
  taskExtensionId: string
  task: Record<string, any>
  extension: Record<string, any>
}

export const createIdentifiedNeedTaskPayload = (
  payload: BaseTaskPayloadProps & { need: string }
): TaskPayload => ({
  taskId: payload.taskId,
  taskExtensionId: payload.taskExtensionId,
  task: {
    Status: payload.status,
  },
  extension: {
    Additional_Notes__c: payload.additionalNotes || '',
    Need__c: payload.need,
  },
})

export const createProvideEducationTaskPayload = (
  payload: BaseTaskPayloadProps & { educationResourceDate: string }
): TaskPayload => ({
  taskId: payload.taskId,
  taskExtensionId: payload.taskExtensionId,
  task: {
    Status: payload.status,
  },
  extension: {
    Additional_Notes__c: payload.additionalNotes || '',
    Provide_Edu_on_Resource_options_Date__c: payload.educationResourceDate,
  },
})

export const createCompleteCBOReferralTaskPayload = (
  payload: BaseTaskPayloadProps & {
    gapName: string
    referral: 'Yes' | 'No'
    dateOfReferral: string
    cboOptions: string[]
  }
): TaskPayload => {
  const gap = normalizeGapName(payload.gapName)
  const columnName =
    CBO_OPTIONS_COLUMN_MAP[gap as keyof typeof CBO_OPTIONS_COLUMN_MAP]

  return {
    taskId: payload.taskId,
    taskExtensionId: payload.taskExtensionId,
    task: {
      Status: payload.status,
    },
    extension: {
      Additional_Notes__c: payload.additionalNotes || '',
      Referral__c: payload.referral,
      Date_of_Referral__c: payload.dateOfReferral,
      [columnName]: payload.cboOptions.join(';'),
    },
  }
}

export const createDetermineReferralOutputTaskPayload = (
  payload: BaseTaskPayloadProps & {
    dateOfOutcome: string
    referralOutcome:
      | 'Pending'
      | 'Receiving Services'
      | 'Did Not Qualify'
      | 'Patient Declined'
      | 'Unable to Reach Member'
      | 'Void'
      | (string & {})
    referralReason?: string
  }
): TaskPayload => ({
  taskId: payload.taskId,
  taskExtensionId: payload.taskExtensionId,
  task: {
    Status: payload.status,
  },
  extension: {
    Additional_Notes__c: payload.additionalNotes || '',
    Date_of_Outcome__c: payload.dateOfOutcome,
    Referral_Outcome__c: payload.referralOutcome,
    Referral_Outcome_Reason__c: payload.referralReason || '',
  },
})

/**
 * Formats a phone number based on its length:
 *
 * 10 digits → (XXX) XXX-XXXX
 * 11 digits → X (XXX) XXX-XXXX
 * 12 digits → XX (XXX) XXX-XXXX
 *
 * If the phone number does not match 10–12 digits,
 * it returns the original value.
 *
 * @param {string} phoneNumber - Raw phone number.
 * @returns {string} - Formatted phone number.
 */
export const formatPhoneNumber = (phoneNumber: string) => {
  if (phoneNumber.length === 10) {
    const part1 = phoneNumber.slice(0, 3)
    const part2 = phoneNumber.slice(3, 6)
    const part3 = phoneNumber.slice(6)
    return `(${part1}) ${part2}-${part3}`
  }

  if (phoneNumber.length === 11) {
    const prefix = phoneNumber.slice(0, 1)
    const part1 = phoneNumber.slice(1, 4)
    const part2 = phoneNumber.slice(4, 7)
    const part3 = phoneNumber.slice(7)
    return `${prefix} (${part1}) ${part2}-${part3}`
  }

  if (phoneNumber.length === 12) {
    const prefix = phoneNumber.slice(0, 2)
    const part1 = phoneNumber.slice(2, 5)
    const part2 = phoneNumber.slice(5, 8)
    const part3 = phoneNumber.slice(8)
    return `${prefix} (${part1}) ${part2}-${part3}`
  }

  // fallback for unexpected lengths
  return phoneNumber
}
