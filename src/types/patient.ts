interface ReadMissionRisk {
  risk: string
  riskStrat: string
}
interface IExternalId {
  fhirId: string
  gorillaHealthId: string
}
export interface Patient {
  externalId: IExternalId | null
  readmissionRisk: ReadMissionRisk | null
  patientId: string
  patientName: string
  dateOfBirth: string
  recordNumber: string
  currentProgram: string
  phoneNumber: string
  enrollmentStatus: string
  primaryLanguage: string
  isInterpreterNeeded: boolean
  hasAllergies: boolean
  ckdStage: string
  customer: string
  streetAddress: string
  city: string
  state: string
  postalCode: string
  county: string
  riskScore: string
  podName: string
  primaryInsurance: string
  athenaId: string
  athenaDepartment: string
  reportingRegion: string
  recentAdmissionDate: string
  cadenceType: string
  carePlanStatus: string
  emergency: any
  comorbidities: string[]
  consentStatus: string
  careplanId: string | null
  clientId: number | null
  lastTaskCompletedDate: string
  cignaTaskCount?: number
  cignaPatientResponse?: string | null
  cignaMessageRelayed: boolean
  palliativePathway?: string | null
  patientAttributeId?: string | null

  homeAddressStreet: string
  homeAddressCity: string
  homeAddressStateCode: string
  homeAddressCountryCode: string
  homeAddressPostalCode: string
  homeAddress4DigitPostalCode: string

  marketOverlap?: string | null


  isCCMMember?: boolean
}
