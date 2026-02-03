import { capitalize } from '@/libs/utils'

export const taskUrgencyVariant: {
  [type: string]: 'danger' | 'default' | 'warning'
} = {
  2: 'danger',
  0: 'default',
  1: 'warning',
}

const athenaWorkflowHelptext = (type: string = '') => {
  if (
    type.toLowerCase().includes('annual visit') ||
    type.toLowerCase().includes('enrollment')
  ) {
    return [
      'If you import the Patient 360 without filling out the Athena HPIs they will be deleted when the import of the Patient 360 assessment occurs. The following Athena HPI templates are required to be completed with an Annual or Initial Enrollment Visit “Annual Visit and MH Standard HPI”',
    ]
  }

  if (
    type.toLowerCase().includes('follow up') ||
    type.toLowerCase().includes('follow-up')
  ) {
    return [
      'If you import the Patient 360 without filling out the Athena HPIs they will be deleted when the import of the Patient 360 assessment occurs. The following Athena HPI templates are required to be completed with a Follow Up Visit “MH Follow Up HPI and MH Standard HPI”',
    ]
  }

  if (
    type.toLowerCase().includes('comprehensive phdv') ||
    type.toLowerCase().includes('comprehensive-phdv') ||
    type.toLowerCase().includes('phdv comprehensive') ||
    type.toLowerCase().includes('phdv-comprehensive')
  ) {
    return [
      'If you import the Patient 360 without filling out the Athena HPIs they will be deleted when the import of the Patient 360 assessment occurs the following Athena HPI templates are required to be completed with a Comprehensive PHDV “MH Standard HPI”',
    ]
  }

  if (
    type.toLowerCase().includes('phdv focused') ||
    type.toLowerCase().includes('phdv-focused')
  ) {
    return ['There are no required Athena HPI templates for a Focused PHDV']
  }

  if (
    type.toLowerCase().includes('inbound') ||
    type.toLowerCase().includes('outbound')
  ) {
    return [
      'There are no required Athena HPI templates for an Inbound / Outbound Support Visit',
    ]
  }

  return null
}

export const stepRequirementCategory: { [name: string]: string } = {
  'obtain-consent-if-invalid': 'complete-visit',
}

export const helpTextSteps = (type: string = '', resourceType: string = '') => {
  const planType = getPlanType(type)
  const planResourceType = getResourceType(resourceType)
  const consentHelpText = obtainConsentIfInvalidHelpText(
    planType,
    planResourceType
  )

  return {
    'obtain-consent-if-invalid': consentHelpText,
    'obtain-consent': consentHelpText,
    'complete-focused-phdv-assessment': [
      'Complete the default assessment in Salesforce.',
    ],
    'athena-potential-diagnosis-list-reviewed': [
      'The Potential Diagnosis list can be located at the top of the Athena A/P or within the Problem List tab.',
    ],
    // 'athena-workflow-in-progress-or-completed-hpi-ros-pe-ap':
    //   athenaWorkflowHelptext(type),
    // 'athena-workflow-completed-hpi-ap': athenaWorkflowHelptext(type),
    'complete-medication-reconciliation-on-athena': [
      'Ensure all medications have a completed sig before signing the encounter.',
      'When the patient is checked into Athena, Surescripts will refresh the active medication list with any recent refills.',
      "If you are the provider stopping a medication during the encounter, select 'Stopped by Specialist' and put in the note section 'Stopped by MH Provider'.",
    ],
    'complete-medication-review': [
      'Review and update the patient’s active medications in the Med Management Tab.',
      'If unable to complete medication review, document reason why.',
    ],
    'review-clinical-interventions': [
      'Review and address open clinical interventions & tasks.',
    ],
    'schedule-follow-up': [
      ' Schedule Follow Up Visit to complete visit.',
      'If unable to schedule follow up, document actions taken',
    ],
    'prioritize-care-goals': [
      'Validation - all target dates are not overdue, something has been added to the additional notes for active goals.',
      'Mark at least 3 condition-related goals active and prioritize goals.',
    ],

    'complete-medication-reconciliation':
      completeMedicationReconciliationHelpText(planType, planResourceType),

    'review-and-enter-results-and-vitals': reviewAndEnterResultsAndVitals(
      planType,
      planResourceType
    ),

    'complete-enrollment-assessment': [
      'Complete CCM Eval for Banner and Initial CCM enrollments.  Complete Patient Eval for all other enrollments.',
    ],

    'complete-patient-evaluation-assessment':
      completePatientEvaluationAssessmentHelpText(planType, planResourceType),

    assessment: ['Complete the default assessment in Patient 360.'],

    'complete-rn-physical-assessment': completeRNPhysicalAssessment(planType),
    'create-and-prioritize-care-goal': [
      'Activate at least 3 condition related care goals.  In addition, ACP care goal should remain active until an advance directive is uploaded.  Activate Hospital Avoidance goal if hospitalized within past 12 months or ER visit within past 6 months.',
    ],
    'review-care-goal-prioritization-and-documentation':
      reviewCareGoalPrioritizationAndDocumentationHelpText(planType),

    'submit-care-plan': [
      'For Cigna SNP, Banner, and CCM - delayed goals must also be filled out.  At least 1 short term goal and 1 long term goal are reuquired for all healthplans.',
    ],

    'complete-clinical-note': completeClinicalNoteHelpText(
      planType,
      planResourceType
    ),
    'scheduled-patient-follow-up': sheduleFollowUpType(
      planType,
      planResourceType
    ),
    'verify-hipaa': [
      'Confirm patient is located in your current licensed state',
    ],
    'update-sdohs': ['Ensure all SDoHs show progress toward closure'],
    'review-and-update-sw-ci-tasks': [
      'Review any open Kidney Transplant and/or Palliative open tasks',
    ],
    'schedule-follow-up-visit-if-any-sdoh-remains-open': [
      'Visits should be scheduled for any unclosed SDoHs in alignment with most recent CBO due date',
      'Schedule APP and/or RN visit, if one is not scheduled already',
    ],
    'complete-clinical-summary-clinical-note': [
      'Ensure all SDoH completion',
      'Document any medical related concerns under clinical summary',
    ],
  }
}

export const getPlanType = (type: string) => ({
  isInbound: type?.toLowerCase().includes('inbound'),
  isEnrollment: type?.toLowerCase().includes('enrollment'),
  isComperhensivePHDV:
    type?.toLowerCase().includes('comprehensive phdv') ||
    type?.toLowerCase().includes('comprehensive-phdv') ||
    type?.toLowerCase().includes('phdv comprehensive') ||
    type?.toLowerCase().includes('phdv-comprehensive'),
  isFollowUp:
    type?.toLowerCase().includes('follow up') ||
    type?.toLowerCase().includes('follow-up'),
  isAnnual: type?.toLowerCase().includes('annual visit'),
  isPalliativeInitialVisit: type
    ?.toLowerCase()
    .includes('palliative initial visit'),
})

export const getResourceType = (resourceType: string) => ({
  isRN: resourceType === 'RN',
  isAPP: resourceType === 'NP' || resourceType === 'APP',
  isMD: resourceType === 'MD',
  isSW: resourceType === 'SW',
})

const completeClinicalNoteHelpText = (
  planType: ReturnType<typeof getPlanType>,
  planResourceType: ReturnType<typeof getResourceType>
) => {
  if (planType.isFollowUp && planResourceType.isRN) {
    return undefined
  }

  return ['Complete the default assessment in Patient 360.']
}
const sheduleFollowUpType = (
  planType: ReturnType<typeof getPlanType>,
  planResourceType: ReturnType<typeof getResourceType>
) => {
  if (planResourceType.isRN || planResourceType.isAPP) {
    return [
      'If no next Social Worker visit is scheduled, please schedule a Social Worker visit if your patient now has an open SDoH or any other social needs the patient needs addressed.',
    ]
  }

  return []
}

const obtainConsentIfInvalidHelpText = (
  planType: ReturnType<typeof getPlanType>,
  planResourceType: ReturnType<typeof getResourceType>
) => {
  if (planType.isFollowUp && planResourceType.isRN) {
    return null
  }

  return [
    'Consents are obtained and documented within Salesforce.',
    'Consents must be obtained to complete visit.',
    'Obtain verbal consent if unable to obtain signed consent at visit.',
  ]
}

const completeMedicationReconciliationHelpText = (
  planType: ReturnType<typeof getPlanType>,
  planResourceType: ReturnType<typeof getResourceType>
) => {
  if (planType.isPalliativeInitialVisit) {
    return [
      'All medication updates must be made in the P360 Medication List.',
      'Do not make updates directly in the Salesforce Medication List.',
      'After updating the P360 list, click “Save and Import” to sync the changes with Athena and Salesforce.',
      'This action refreshes the Athena and Salesforce Medication List with the latest changes from P360.',
      'In the Assessment, if the "Medication Review Completed" or "Reviewed or Reconciled current medications and discharge medications" is documented as "Yes", this triggers the Medication Review Process (MRP).',
      'The MRP notifies the pharmacy team the medication list is complete and accurate. The pharmacy team will then perform a Comprehensive Medication Review (CMR).',
    ]
  }

  if (
    planResourceType.isAPP &&
    (planType.isAnnual ||
      planType.isComperhensivePHDV ||
      planType.isEnrollment ||
      planType.isFollowUp)
  ) {
    return [
      'All medication updates must be made in the P360 Medication List.',
      'Do not make updates directly in the Athena Medication List.',
      'After updating the P360 list, click “Save and Import” to sync the changes with Athena and Salesforce.',
      'This action refreshes the Athena and Salesforce Medication List with the latest changes from P360.',
      'In the Assessment, if the "Medication Review Completed" or "Reviewed or Reconciled current medications and discharge medications" is documented as "Yes", this triggers the Medication Review Process (MRP).',
      'The MRP notifies the pharmacy team the medication list is complete and accurate. The pharmacy team will then perform a Comprehensive Medication Review (CMR). ',
    ]
  }

  if (
    planResourceType.isRN &&
    (planType.isAnnual ||
      planType.isComperhensivePHDV ||
      planType.isEnrollment ||
      planType.isFollowUp)
  ) {
    return [
      'All medication updates must be made in the P360 Medication List.',
      'Do not make updates directly in the Salesforce Medication List.',
      'After updating the P360 list, click “Save and Import” to sync the changes with Athena and Salesforce.',
      'This action refreshes the Athena and Salesforce Medication List with the latest changes from P360.',
      'In the Assessment, if the "Medication Review Completed" or "Reviewed or Reconciled current medications and discharge medications" is documented as "Yes", this triggers the Medication Review Process (MRP).',
      'The MRP notifies the pharmacy team the medication list is complete and accurate. The pharmacy team will then perform a Comprehensive Medication Review (CMR).',
    ]
  }

  return []
}

const reviewAndEnterResultsAndVitals = (
  planType: ReturnType<typeof getPlanType>,
  planResourceType: ReturnType<typeof getResourceType>
) => {
  if (
    planType.isAnnual ||
    planType.isComperhensivePHDV ||
    (planType.isFollowUp && planResourceType.isAPP) ||
    (planType.isEnrollment && planResourceType.isAPP)
  ) {
    return [
      'Review a comprehensive list of consolidated lab results across all of the monogram health data sources.',
      'Add any lab results that are missing, ensure that any lab result that will impact a care gap, or a monogram health clinical intervention is current.',
      'The last three results of labs included in the compact lab view will import into the Athena HPI.',
    ]
  }

  return [
    'Review a comprehensive list of consolidated lab results across all of the monogram health data sources.',
    'Add any lab results that are missing, ensure that any lab result that will impact a care gap, or a monogram health clinical intervention is current.',
  ]
}

const completePatientEvaluationAssessmentHelpText = (
  planType: ReturnType<typeof getPlanType>,
  planResourceType: ReturnType<typeof getResourceType>
) => {
  if (planResourceType.isRN && planType.isFollowUp) {
    return ['Complete Patient Eval for follow up visits of any Healthplan.']
  }

  return ['Complete the default assessment in Patient 360.']
}

const completeRNPhysicalAssessment = (
  planType: ReturnType<typeof getPlanType>
) => {
  if (
    planType.isFollowUp ||
    planType.isEnrollment ||
    planType.isComperhensivePHDV
  ) {
    return [
      "Complete the RN Physical Assessment, once completed, Click 'Start Another Assessment' to complete any additional assessments as needed.",
    ]
  }

  return ['Complete the default assessment in Patient 360.']
}

const reviewCareGoalPrioritizationAndDocumentationHelpText = (
  planType: ReturnType<typeof getPlanType>
) => {
  if (planType.isComperhensivePHDV || planType.isFollowUp) {
    return [
      'Document progress on each active care goal.',
      'Ensure target dates are not expired.',
      'Readjust priorities as needed.',
      'Close met care goals and/or activate new care goals.',
    ]
  }

  return [
    'Validation - all target dates are not overdue, something has been added to the additional notes for active goals.',
    'Mark at least 3 condition-related goals active and prioritize goals.',
  ]
}

export const CLINICAL_SELECTION_OPTIONS = [
  { id: 'bp', name: 'Blood pressure' },
  { id: 'egfr', name: 'eGFR' },
  { id: 'a1c', name: 'A1C' },
  { id: 'uacr', name: 'uACR' },
  { id: 'weight', name: 'Weight' },
  { id: 'bmi', name: 'BMI' },
  { id: 'height-inches', name: 'Height (inches)' },
  { id: 'height-feet', name: 'Height (feet)' },
  { id: 'pulse', name: 'Pulse' },
  { id: 'o2', name: 'O2' },
  { id: 'temperature', name: 'Temperature' },
  { id: 'respiration', name: 'Respiration' },
  { id: 'pain-scale', name: 'Pain Scale' },
]

export enum LabResultCategories {
  Chemistry = 'Chemistry',
  Endocrine = 'Endocrine',
  Urine = 'Urine',
  CompleteBloodCount = 'Complete Blood Count',
  Lipids = 'Lipids',
  Preventative = 'Preventative',
  Micro = 'Micro',
  Anemia = 'Anemia',
  Cardiac = 'Cardiac',
  Coagulation = 'Coagulation',
  DrugDosing = 'Drug Dosing',
  CardiologyImaging = 'Cardiology Imaging',
  PulmonarySpirometry = 'Pulmonary Spirometry',
  PulmonaryFunction = 'Pulmonary Function',
  PreventativeImaging = 'Preventative Imaging',
}

export const contentNavs: { [nav: string]: { id: string; name: string }[] } = {
  new: [
    { id: 'patient-info', name: 'Patient information' },
    { id: 'biometric', name: 'Biometric' },
    { id: 'task', name: 'Outstanding tasks' },
    { id: 'gaps', name: 'Gaps to close' },
    { id: 'admission-history', name: 'Admission history' },
    { id: 'next-visits', name: 'Next visits' },
  ],

  'care-plan': [
    { id: 'patient-info', name: 'Patient information' },
    { id: 'biometric', name: 'Biometric' },
    { id: 'clinical-intervention', name: 'Clinical intervention' },
    { id: 'pathway-goals', name: 'Pathway goals' },
    { id: 'social-determinant', name: 'Social determinant' },
    { id: 'admission-history', name: 'Admission history' },
    { id: 'medication', name: 'Medication' },
    { id: 'athenaOrders', name: 'Athena orders' },
    { id: 'complete-h-encounter', name: 'Completed health encounters' },
    { id: 'next-visits', name: 'Next schedule visit' },
  ],

  'medication-timeline': [
    { id: 'historic', name: 'Historic' },
    // { id: 'reversal', name: 'Reversal' },
    { id: 'entered-in-error', name: 'Entered in error' },
  ],
}

export const careGoalPatientAcceptanceOptions = [
  {
    id: 'Caregiver does not agree to this goal at time of creation',
    name: 'Caregiver does not agree to this goal at time of creation',
  },
  {
    id: 'Patient agrees to and acknowledges this goal',
    name: 'Patient agrees to and acknowledges this goal',
  },
  {
    id: 'Patient does not agree to this goal at time of creation',
    name: 'Patient does not agree to this goal at time of creation',
  },
  {
    id: 'Caregiver agrees to and acknowledges this goal',
    name: 'Caregiver agrees to and acknowledges this goal',
  },
]
export const careGoalStatusptions = [
  {
    id: 'Active',
    name: 'Active',
  },
  {
    id: 'Delayed',
    name: 'Delayed',
  },
  {
    id: 'Closed',
    name: 'Completed',
  },
]

export const careGoalBarrierOptions = [
  {
    id: 'Access to Care: Patient needs help finding or maintaining local healthcare services.',
    name: 'Patient needs help finding or maintaining local healthcare services.',
    // keyword: 'Access to Care',
  },
  {
    id: 'Change: Patient has difficulty making necessary changes.',
    name: 'Patient has difficulty making necessary changes.',
    keyword: 'Change',
  },
  {
    id: 'Education: Patient needs education about their health condition and how Monogram services can help.',
    name: 'Patient needs education about their health condition and how Monogram services can help.',
    keyword: 'Education',
  },
  {
    id: 'Health Beliefs – Patient has certain customs and traditions that impact their health.',
    name: 'Patient has certain customs and traditions that impact their health.',
    keyword: 'Health Beliefs',
  },
  {
    id: 'Language: Patient needs communication in language they can easily understand.',
    name: 'Patient needs communication in language they can easily understand.',
    keyword: 'Language',
  },
  {
    id: 'Prioritization: Patient has other issues to prioritize first.',
    name: 'Patient has other issues to prioritize first.',
    keyword: 'Prioritization',
  },
  {
    id: 'Reminders: Patient needs reminders or assistance to complete self-management activities.',
    name: 'Patient needs reminders or assistance to complete self-management activities.',
    keyword: 'Reminders',
  },
  {
    id: 'Resources: Patient needs assistance obtaining/using equipment, supplies, or other resources.',
    name: 'Patient needs assistance obtaining/using equipment, supplies, or other resources.',
    keyword: 'Resources',
  },
  {
    id: 'Safety: Patient has difficulty completing tasks safely.',
    name: 'Patient has difficulty completing tasks safely.',
    keyword: 'Safety',
  },
  {
    id: 'SDOH: Patient needs financial, housing, food, or transportation assistance.',
    name: 'Patient needs financial, housing, food, or transportation assistance.',
    keyword: 'SDOH',
  },
  {
    id: 'Support: Patient needs additional support with their healthcare needs.',
    name: 'Patient needs additional support with their healthcare needs.',
    keyword: 'Support',
  },
]
export const alcoholCboOptionsoptions = [
  {
    id: 'Alcohol Anonymous',
    name: 'Alcohol Anonymous',
  },
  {
    id: 'Rehabilitation Services',
    name: 'Rehabilitation Services',
  },
  {
    id: 'Health Plan Benefit',
    name: 'Health Plan Benefit',
  },
  {
    id: 'Other',
    name: 'Other',
  },
]
export const routeOptions = [
  'Oral',
  'Inhaled',
  'Subcutaneous',
  'In Ear',
  'In Eye',
  'Sublingual',
  'Intramuscular',
  'Intravenous',
  'Rectal',
  'Vaginal',
  'Topical',
  'Intranasal',
  'Injection',
  'Per Tube',
].map((route) => ({
  id: route,
  name: route,
}))

export const howOftenOptions = [
  'once a day',
  'twice a day',
  'three times a day',
  'four times a day',
  'every 6 hours',
  'every 8 hours',
  'every 12 hours',
  'once a week',
  'three times a week',
  'once a month',
  'as needed',
  'every other day',
  'as directed',
].map((howOften) => ({
  id: howOften,
  name: capitalize(howOften),
}))

export const useInstructionOptions = [
  'after meals',
  'at bedtime',
  'before meals',
  'on an empty stomach',
  'per sliding scale',
  'X 3 every 5 minutes for max 3 doses',
  'with food',
  'with glass of water/fluid',
  'with meals',
].map((useInstruction) => ({
  id: useInstruction,
  name: capitalize(useInstruction),
}))

export const timesofDayOptions = [
  '1:00 AM(0100)',
  '2:00 AM(0200)',
  '3:00 AM(0300)',
  '4:00 AM(0400)',
  '5:00 AM(0500)',
  '6:00 AM(0600)',
  '7:00 AM(0700)',
  '8:00 AM(0800)',
  '9:00 AM(0900)',
  '10:00 AM(1000)',
  '11:00 AM(1100)',
  '12:00 PM(1200)',
  '1:00 PM(1300)',
  '2:00 PM(1400)',
  '3:00 PM(1500)',
  '4:00 PM(1600)',
  '5:00 PM(1700)',
  '6:00 PM(1800)',
  '7:00 PM(1900)',
  '8:00 PM(2000)',
  '9:00 PM(2100)',
  '10:00 PM(2200)',
  '11:00 PM(2300)',
  '12:00 AM(0000)',
].map((timesofDay) => ({
  id: timesofDay,
  name: timesofDay.split('(')[0],
}))

export const statusOptions = [
  'ACTIVE',
  'ENTERED IN ERROR',
  'REVERSAL',
  'HISTORIC',
].map((status) => ({
  id: status,
  name: capitalize(status.toLowerCase()),
}))

export const medicationFormOptions = [
  'Milligram(s) (mg)',
  'Unit(s)',
  'Oral Tablet',
  'Microgram(s) (mcg)',
  'Gram(s) (g)',
  'Milliliter(s) (mL)',
  'Puff(s)',
  'Oral Capsule',
  'International Unit(s) (IU)',
  'Chewable Tablet',
  'Inhalation(s)',
  'Nasal Spray',
  'Buccal Film',
  'Buccal Tablet',
  'Chewable Tablet',
  'Chewing Gum',
  'Delayed Release Oral Capsule',
  'Delayed Release Oral Granules',
  'Delayed Release Oral Tablet',
  'Disintegrating Oral Tablet',
  'Douche',
  'Drops',
  'Drug Implant',
  'Dry Powder Inhaler',
  'Effervescent Oral Tablet',
  'Enema',
  'Extended Release Oral Capsule',
  'Extended Release Oral Tablet',
  'Extended Release Suspension',
  'Gas for Inhalation',
  'Inhalation Powder',
  'Inhalation Solution',
  'Inhalation Spray',
  'Inhalation Suspension',
  'Irrigation Solution',
  'Litre (s)',
  'Medicated Pad',
  'Medicated Patch',
  'Medicated Shampoo',
  'Metered Dose Nasal Spray',
  'Milliequivalent(s) (mEq)',
  'Mouthwash',
  'Mucosal Spray',
  'Nasal Gel',
  'Nasal Ointment',
  'Nasal Powder',
  'Nasal Spray',
  'Ophthalmic Gel',
  'Ophthalmic Ointment',
  'Ophthalmic Solution',
  'Ophthalmic Suspension',
  'Oral Film',
  'Oral Gel',
  'Oral Granules',
  'Oral Lozenge',
  'Oral Ointment',
  'Oral Paste',
  'Oral Powder',
  'Oral Spray',
  'Oral Suspension',
  'Otic Ointment',
  'Otic Suspension',
  'Paste',
  'Powder Spray',
  'Rectal Cream',
  'Rectal Ointment',
  'Rectal Solution',
  'Rectal Suppository',
  'Sublingual Film',
  'Sublingual Tablet',
  'Tablet for Oral Suspension',
  'Toothpaste',
  'Topical Cream',
  'Topical Foam',
  'Topical Gel',
  'Topical Lotion',
  'Topical Oil',
  'Topical Ointment',
  'Topical Powder',
  'Topical Spray',
  'Topical Suspension',
  'Transdermal System',
  'Urethral Suppository',
  'Vaginal Cream',
  'Vaginal Foam',
  'Vaginal Insert',
  'Vaginal Ointment',
].map((form) => ({
  id: form,
  name: capitalize(form.toLowerCase()),
}))

export const goalStepStatusOptions = [
  {
    id: '',
    name: 'None',
  },
  {
    id: 'Open',
    name: 'In Progress',
  },
  {
    id: 'Completed',
    name: 'Completed',
  },
]

export const stopReasonOptions = [
  'Duplicate Drug/Dose Entry',
  'Adverse Reaction',
  'End Of Course',
  'Cost',
  'Patient Refused',
  'Increased Dose',
  'Decreased Dose',
  'Stopped By MH Provider',
  'Stopped By PCP',
  'Stopped By Specialist',
  'System Duplication',
  'No Longer Indicated',
  'Not Known',
].map((reason) => ({
  id: reason,
  name: reason,
}))

export const OPTIONS_SOCIAL_DETERMINANT_TYPE = [
  {
    id: 'Abuse or neglect situation',
    name: 'Abuse or neglect situation',
  },
  {
    id: 'Alcohol concern',
    name: 'Alcohol concern',
  },
  {
    id: 'Behavioral Health',
    name: 'Behavioral Health',
  },
  {
    id: 'Medical Need',
    name: 'Medical Need',
  },
  {
    id: 'Transportation Insecurity',
    name: 'Transportation Insecurity',
  },
  {
    id: 'Utility Insecurity',
    name: 'Utility Insecurity',
  },
]

export const OPTIONS_SOCIAL_DETERMINANT_PRIORITY = [
  {
    id: 'Normal',
    name: 'Normal',
  },
  {
    id: 'High',
    name: 'High',
  },
  {
    id: 'Urgent',
    name: 'Urgent',
  },
]

export const OPTIONS_SOCIAL_DETERMINANT_STATUS = [
  {
    id: 'Open',
    name: 'Open',
  },
  {
    id: 'Completed',
    name: 'Completed',
  },
  {
    id: 'Not Applicable',
    name: 'Not Applicable',
  },
]

export const OPTIONS_SOCIAL_DETERMINANT_OUTCOME = [
  {
    id: 'Pending',
    name: 'Pending',
  },
  {
    id: 'Receiving Services',
    name: 'Receiving Services',
  },
  {
    id: 'Did Not Qualify',
    name: 'Did Not Qualify',
  },
  {
    id: 'Patient Declined',
    name: 'Patient Declined',
  },
  {
    id: 'Unable to Reach Member',
    name: 'Unable to Reach Member',
  },
  {
    id: 'Void',
    name: 'Void',
  },
]

export const OPTIONS_SOCIAL_DETERMINANT_MEDICAL_NEED = [
  { id: 'DME', name: 'DME' },
  { id: 'Home Health', name: 'Home Health' },
  { id: 'Transplant Referral', name: 'Transplant Referral' },
  { id: 'Hospice Services', name: 'Hospice Services' },
  { id: 'Palliative Services', name: 'Palliative Services' },
  { id: 'MD Referral', name: 'MD Referral' },
  { id: 'Advanced Care Planning', name: 'Advanced Care Planning' },
  { id: 'Other', name: 'Other' },
  { id: 'Specialist', name: 'Specialist' },
]

export const OPTIONS_SOCIAL_DETERMINANT_LEVEL = [
  { id: 'Complex', name: 'Complex' },
  { id: 'Moderate', name: 'Moderate' },
]

export const presetStatusptions = [
  {
    id: 'Open',
    name: 'Open',
  },
  {
    id: 'Completed',
    name: 'Completed',
  },
  {
    id: 'Not Applicable',
    name: 'Not Applicable',
  },
]

export const OPTIONS_LAST_CIGNA_PATIENT_RESPONSE = [
  { id: 'Did not review with Patient', name: 'Did not review with Patient' },
  { id: 'No interest in changing', name: 'No interest in changing' },
  { id: 'Declined to answer', name: 'Declined to answer' },
  { id: 'Already changed', name: 'Already changed' },
  { id: 'Unsure', name: 'Unsure' },
  { id: 'Interest in Changing', name: 'Interest in Changing' },
]

export const CLINICIAN_WORKING_AS_OPTIONS = [
  { id: 'System Selected - NP/MD', name: 'Advanced Practice Provider (APP)' },
  { id: 'System Selected - RN', name: 'Registered Nurse (RN)' },
  {
    id: 'Clinician Selected - NP/MD',
    name: 'Advanced Practice Provider (APP)',
  },
  { id: 'Clinician Selected - RN', name: 'Registered Nurse (RN)' },
]

export const OPTIONS_LAST_CIGNA_PATIENT_RESPONSE_MARKET_OVERLAP = [
  { id: 'AEP Change Communicated', name: 'AEP Change Communicated' },
]
