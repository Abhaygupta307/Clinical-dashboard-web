import { buildMedicationPayload } from '@/libs/utils'
import {
  AnemiaBiometricFields,
  CardiacBiometricFields,
  CardiologyImagingBiometricFields,
  ChemistryBiometricFields,
  CoagulationBiometricFields,
  CompleteBloodCount,
  DrugDosingBiometricFields,
  EndocrineBiometricFields,
  LipidsBiometricFields,
  MicroBiometricFields,
  PreventativeBiometricFields,
  PreventativeImagingBiometricFields,
  PulmonaryImagingBiometricFields,
  UrineBiometricFields,
} from './biometric-results-fields'

export interface User {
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
}

export interface ReadMissionRisk {
  patientId: string
  risk: string
  riskStrat: string
}
export interface Biometric {
  weightValue: number
  bmiValue: number
  heightInches: number
  heightInInchesValue: number
  weightLastUpdated: string
  heightFeetLastUpdated: string
  weightPrevValue: number
  gfrValue: number
  gfrLastUpdated: string
  a1cValue: number
  a1cLastUpdated: string
  bpValue: string
  bpLastUpdated: string
  gfrPrevValue: number
  gfrPrevLastUpdated: string
  a1cPrevValue: number
  a1cPrevLastUpdated: string
  bpPrevValue: string
  bpPrevLastUpdated: string
  heightInInchesLastUpdated: string
  heightFeetValue: number
  heightInchesValue: number
  uacrValue: number
  uacrModifiedBy: string
  uacrLastUpdated: string
}

export interface LabResult {
  testName: string
  dueDate: string
  result: string
}
export interface PatientInfoItem {
  name: string
  data: string
  link: string
  variantType: 'success' | 'info' | ''
}

export interface NextScheduleVisitItems {
  id: string
  appointmentDate: string
  appointmentTime: string
  appointmentType: string
  clinicianName: string
  status: string
  type: string
  category: string
}

export interface AdmissionHistoryItems {
  admissionDate: string
  admissionFacility: string
  admissionReason: string
  dischargeDate: string
  admissionType: string
}

export type Task = {
  id: string
  taskName: string
  dueDate: string
  urgency: string
  assignedTo: string
}

export interface CareTeam {
  name: string
  designation: string
  phone: string
  teamType?: 'internal' | 'external'
}

export interface PathwayGoals {
  id: string
  name: string
  description: string
  expectedOutcome: string
  targetCompletionDate: string
  status: string
  clinicalPriority: string
}

export interface ITrendData {
  date: string
  value: any
  weightDifference?: number | undefined
}

export interface ICMRDocument {
  id: string
  name: string
}

export interface ICarePlan {
  id: string | null
  approvalDate: string | null
  enrollmentDate: string
  status: string
}

export interface EmergencyContact {
  deptId: string | null
  deptType: string | null
  emergencyPhone: string | null
}

export interface Summary {
  summary: string | null
  date: string
  id: string
  summaryId: string
  fhirId: string
  editor?: string
}
export interface SummaryHistoryData {
  id: string
  versionId: number
  lastUpdated: string
  effectiveDate: string
  status: string
  description: string
  summary: string
  fhirId: string
}

export interface MedicationItem {
  medication: string
  dose: string
  medicationDescription: string
  useInstructions: string
  timesofDay: string
  howOften: string
  lastModifiedDate: string
}

export interface SignedInUser {
  id: string
  name: string
  email: string
  region?: string
  pod?: string
  roleId: string
  title: string
  schedulingPilotUser?: boolean
}

export interface ClinicalIntervention {
  id: string
  goalAssignmentGoalType: string
  subject: string
  status: string
  patient: string
  goalAssignment: string
  goalAssignmentStatus: string
  dueDate: string
}

export interface ICarePlanApprovalStatus {
  id: string
  currentStatus: string
  currentStep: string | null
  stepNodeId: string | null
  carePlanApprovalSlug: string
  description: string
  processInstanceId: string
  processDefinitionId: string
  carePlanStatus: string
  workItem: {
    id: string
    actorId: string
    originalActorId: string
    actorRoleId: string
    originalActorRoleId: string
  }
}

export interface IExternalId {
  fhirId: string
  gorillaHealthId: string
}

export interface SocialDeterminant {
  id: string
  gapName: string
  status: string
  patientId: string
  communityBasedOrganization: string

  priority: string
  sdohLevel: string
  referralStatus: string
  referralNote?: string
  completedDate?: string
  createdDate: string
  lastModifiedBy: string
  lastModifiedDate: string

  dateOfReferral?: string
  pendingStatusReason?: string
  need?: string

  careBarrierType: string

  dueDate?: string

  reasonToCreateSDOH?: string

  // presetTasks?: SocialDeterminantTask[]
  // parentCareBarrierId?: string
  // parentCareBarrierdId?: string
  // referred?: string | null
}

export interface SocialDeterminantTask {
  id: string
  taskExtensionId: string | null
  name: string
  status: string
  dueDate: string
  referral: string | null
  dateOfOutcome: string | null
  referralOutcome: string | null
  referralReason: string | null
  additionalNotes: string | null
  cboOptions: string | null
  educationOnResourceDate: string | null
  dateOfReferral: string | null
  need: string | null
  lastModifiedDate: string
}

export interface SocialDeterminantReferral {
  id: string
  name: string
  nameLarge: string
  dueDate: string
  dateOfReferral: string
  organizationAddressAndContactInfo: string
  otherOrganizationAddressInfo: string
  parentCareBarrierId: string
  patientId: string

  referralNotes: string
  referralOutcome: string
  sdohLevel: string | null
  communityBasedOrganization: string

  createdDate: string
  createdBy: string
  lastModifiedDate: string
  lastModifiedBy: string
  careBarrierType: string
}

export interface SocialDeterminantTypesPicklist {
  sdohId: string
  sdoh: string
  cbo: string
}

export interface CompletedHealthEncounters {
  date: string
  professional: string
  modality: string
  reason: string
}
export interface IViewAllAssessments {
  id: string
  name: string
  questionSetId: string
  assessmentType: string
  completedDate: string
  compledtedTabs: string
  createdBy: string
  completedBy: string
  lastModifiedDate: string
}

export interface AthenaOrders {
  id: string
  documentClass: string
  documentDescription: string
  orderCreatedDateTime: string
  status: string
  athenaOrders: string
}

export interface Appointment {
  appointmentId: string
  patientName: string
  appointmentType?: string | null
  startDate?: string | null
  startTime?: string | null
  endTime?: string | null
  status: string
  meetingLink?: string
  clinicianName: string
  category: string
  type: string
  confirmationStatusData?: string
  duration?: number
  confirmationStatus?: string
  timeWindowed?: boolean
  resourceType?: string
}
export type Gaps = {
  id: string
  name: string
  description: string
  lastModifiedDate: null | string
  progressDate: null | string
  resultDate: null | string
}

export type BiometricVitals =
  | 'egfr'
  | 'bp'
  | 'a1c'
  | 'weight'
  | 'uacr'
  | 'height'
  | 'pulse'
  | 'o2_sat'
  | 'temperature'
  | 'respiratory_rate'
  | 'pain_scale'
  | 'creatinine'
  | 'potassium'
  | 'bicarbonate'
  | 'albumin_serum'
  | 'vitamin_d3'
  | 'pth'
  | 'glucose'
  | 'ldl'
  | 'triglycerides'
  | 'wbc_count'
  | 'hemoglobin'
  | 'iron'
  | 'ferritin'
  | 'tibc'
  | 'location'
  | 'position'
  | 'cuff_size'
  | 'bp_time'
  | 'bmi'
  | 'unable_bp'
  | 'unable_bp_reason'
  | 'temp_fahrenheit'

export interface BiometricData {
  id: string
  date: string
  values: {
    Albumin_Serum__c?: string
    Albumin_c?: string
    BicarbonateN__c?: string
    CreatinineN__c?: string
    eGFRN__c?: string
    Ferritin__c?: string
    GlucoseN__c?: string
    HbA1cN__c?: string
    Hemoglobin_Hgb__c?: string
    Iron__c?: string
    LDL__c?: string
    Parathyrin__c?: string
    PotassiumN__c?: string
    Total_Iron_binding_capacity_TIBC__c?: string
    Triglycerides_TG__c?: string
    Vitamin_D3__c?: string
    White_Blood_Cell_Count__c?: string
    Albumin_Creatinine_Ratio_Urine__c?: string
    CreatedDate: string
    CreatedById: string
    CreatedByName: string
  } & ChemistryBiometricFields &
    CompleteBloodCount &
    LipidsBiometricFields &
    UrineBiometricFields &
    PreventativeBiometricFields &
    MicroBiometricFields &
    EndocrineBiometricFields &
    AnemiaBiometricFields &
    CardiacBiometricFields &
    CoagulationBiometricFields &
    DrugDosingBiometricFields &
    CardiologyImagingBiometricFields &
    PulmonaryImagingBiometricFields &
    PreventativeImagingBiometricFields
}
export interface VitalsBiometricData {
  id: string
  date: string
  values: {
    Height_Inches__c?: string
    Unable_to_Obtain_Blood_Pressure__c?: string
    Reason_Unable_to_Obtain_Blood_Pressure__c?: string
    Pain_Scale_Assessment_1_10__c?: string
    O2_Sat__c?: string
    Pulse__c?: string
    Date_Time_BP_Taken__c?: string
    BP_Obtained__c?: string
    Other_BP_Details__c?: string
    BMI__c?: string
    Temperature__c?: string
    Cuff_Size__c?: string
    Location__c?: string
    Position__c?: string
    Height_Feet__c?: string
    Respiratory_Rate__c?: string
    Height_Feet_Inches__c?: string
    Temperature_Fahrenheit__c?: string
    Weight__c?: string
    BP__c?: string
    Blood_Pressure_Systolic__c?: string
    Blood_Pressure_Diastolic__c?: string
    CreatedDate: string
    CreatedById: string
    CreatedByName: string
  }
}

export interface BiometricLabsData {
  id: string
  date: string
  values: {
    Albumin_Serum__c?: string
    Albumin_c?: string
    Bicarbonate__c?: string
    Creatinine__c?: string
    eGFR__c?: string
    Ferritin__c?: string
    Glucose__c?: string
    HbA1c__c?: string
    Hemoglobin_Hgb__c?: string
    Iron__c?: string
    LDL__c?: string
    Parathyrin__c?: string
    Potassium__c?: string
    Total_Iron_binding_capacity_TIBC__c?: string
    Triglycerides_TG__c?: string
    Vitamin_D3__c?: string
    White_Blood_Cell_Count__c?: string
    Albumin_Creatinine_Ratio_Urine__c?: string
    CreatedDate: string
  }
}

export interface ClinicianSafety {
  id: string
  safetyLevel: string
  note: string
  createdDate: string
  createdBy: string
  indicators: string
  concern: string
  status: string
}

export interface StepCareGoalCompletion {
  id: string
  step: string
  completedDate: string
  status: string
  startDate: string
}
export interface CareGoals {
  id: string
  name: string
  description: string
  barriers: string
  expectedOutcome: string
  targetCompletionDate: string
  completionDate: string
  status: string
  clinicalPriority: number
  patientAcceptance: string
  progressTowardGoal: string
  eligibilityCriteria: string
  lastModifiedbBy: string
  createdBy: string
  assessmentId: string
  createdDate: string
  lastModifiedDate: string
  assessmentName: string
  goalDefinitionId: string
  stepsForCompletion: StepCareGoalCompletion[]
}

export interface PatientMedicationDosage {
  id: string
  dose: string
  route: string
  howOften: string
  useInstructions: string
  timeOfDay: string
  patientInstruction: string
  comments: string
  monitoringProvider: string | null
  lastModifiedByName: string | null
  lastModifiedDate: string
  lastModifiedByUserName: string | null
  lastModifiedByUserId: string | null
  dateLastModifiedByUser: string | null
  athenaEncounterId?: string
  unit: string
  medicationDescription: string | null
}

export interface Medication {
  brandNameAlternative: string
  gpi14Code: string
  id: string
  name: string
  rxNormCode: string
  termType: string
  brand: string
  strength: string
  doseForm: string
  ingredient: string
  route: string
  athenaMedId: string
  customMedication: boolean
}

export interface MedicationRequest {
  id: string
  prescriber: string
  pharmacyName: string
  pharmacyAddress: string
  diagnosis: string
  ndc: string
  pharmBDIndicator: string
  claimId: string
  npi: string
  prescribingProviderNpi: string
  initialFillDuration: string
  initialFillQuantity: string
  presriptionDate: string
  pharmacyNPI: string
  athenaEncounterId?: string
  status?: string
  customMedication?: boolean
  customMedicationId?: string | null
}

export interface MedicationStatement {
  id: string
  readonly: boolean
  newlyCreated: boolean
  newlyUpdated: boolean
  claimId: string
  medicationRequest: MedicationRequest | null
  claimReversed: boolean
  startDate: string
  status: string
  pharmacyClaims: boolean
  patientPaidAmount: string
  medicationDescription: string
  ndc: string
  fillDate: string
  medicationDosage: PatientMedicationDosage | null
  medication: Medication | null
  entryId: string
  sourceSystem: string | null
  medicationName: string
  needToReconcile?: boolean
  prescriberProviderAddress1?: string
  prescriberProviderAddress2?: string
  prescriberProviderCity?: string
  prescriberProviderState?: string
  prescriberProviderZip?: string
  prescriber?: string
  quantity?: string
  daysSupply?: string
  pharmacyName?: string
  athenaEncounterId?: string
  sig?: string | null
  stopDate?: string | null
  stopReason?: string | null
  isValidMedId?: boolean
}

export interface MedicationPayload {
  medStatementSFId?: string | null
  medRequestSFId?: string | null
  name: string
  dose: string
  unit: string
  route: string
  howOften: string
  timesOfDay: string
  useInstructions: string
  patientInstruction?: string
  medReqNDC?: string
  gpi14Code: string
  medStmntNDC?: string
  rxnormCode: string
  pmdSFId?: string | null
  patientSFId: string
  pharmClaims: boolean
  claimReversed: boolean
  status: string
  medicationDescription?: string
  claimId?: string
  medRequestClaimId?: string
  medStatement: MedicationStatement
  comments?: string
  lastModifiedByName?: string | null
  lastModifiedDate?: string | null
  sig?: string | null
  stopDate?: string | null
  stopReason?: string | null
  encounterId?: string | null
  syncWithPatient360?: boolean
  customMedication?: boolean
  customMedicationId?: string | null
}

export interface CurrentMedicationResponse {
  sfRecords: MedicationStatement[]
  athenaRecords: MedicationStatement[]
}

export type MedicationSFPayload = ReturnType<typeof buildMedicationPayload>
export interface GoalsSteps {
  id: string
  Start_Date__c?: string
  Completion_Date__c?: string
  Status__c: string
  Progress_Notes__c: string
  completedDate?: string
  startDate?: string
  status?: string
  progressNotes?: string
}

export interface PicklistOption {
  id: string
  name: string
  disabled?: boolean
}

export interface CBOOption {
  label: string
  value: string
}

export interface Workplan {
  workPlanId: string
  serviceAppointmentId: string
  appointmentNumber: string
  isCompleted: boolean
  unableToCompleteReason: string | null
  checklist: WorkplanChecklist[]
  appointment: Appointment
}

export interface WorkplanChecklist {
  id: string
  name: string
  slug: string
  status: string
}

export type Analytes = {
  name: string
  order?: number
  values: [
    {
      date: string
      value: string
    },
  ]
}

export type Assessment = {
  athenaId: string | undefined
  assessmentSfId: string
  encounterId: string | undefined
  assessmentText: string
}

export interface HPIImportPayload {
  salesforceid: string
  analytes: Analytes[]
  vitals: Analytes[]
  assessmentrequests: Assessment[]
  autoimport: boolean
}
