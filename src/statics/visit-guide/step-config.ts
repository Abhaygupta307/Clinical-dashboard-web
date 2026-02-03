export const stepsSettings: {
  [key: string]: {
    requiredForVisitCompletion: string[]
    requiredForWorkplanCompletion: boolean | string[]
  }
} = {
  'obtain-consent-if-invalid': {
    requiredForVisitCompletion: [
      'Enrollment',
      'Comprehensive PHDV',
      'Follow-Up',
      'Follow Up',
      'Focused PHDV',
    ],
    requiredForWorkplanCompletion: [
      'Enrollment',
      'Comprehensive PHDV',
      'Follow-Up',
      'Follow Up',
      'Focused PHDV',
    ],
  },
  'obtain-consent': {
    requiredForVisitCompletion: [
      'Enrollment',
      'Comprehensive PHDV',
      'Follow-Up',
      'Follow Up',
      'Focused PHDV',
    ],
    requiredForWorkplanCompletion: [
      'Enrollment',
      'Comprehensive PHDV',
      'Follow-Up',
      'Follow Up',
      'Focused PHDV',
    ],
  },
  'schedule-patient-follow-up': {
    requiredForVisitCompletion: [
      // 'Enrollment',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
    ],
    requiredForWorkplanCompletion: [
      // 'Enrollment',
      // 'Annual',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
      // 'Follow-Up',
      // 'Follow Up',
    ],
  },
  'scheduled-patient-follow-up': {
    requiredForVisitCompletion: [
      // 'Enrollment',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
    ],
    requiredForWorkplanCompletion: [
      // 'Enrollment',
      // 'Annual',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
      // 'Follow-Up',
      // 'Follow Up',
    ],
  },
  'schedule-follow-up': {
    requiredForVisitCompletion: [
      // 'Enrollment',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
    ],
    requiredForWorkplanCompletion: [
      // 'Enrollment',
      // 'Annual',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
      // 'Follow-Up',
      // 'Follow Up',
    ],
  },
  'scheduled-follow-up': {
    requiredForVisitCompletion: [
      // 'Enrollment',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
    ],
    requiredForWorkplanCompletion: [
      // 'Enrollment',
      // 'Annual',
      // 'Comprehensive PHDV',
      // 'Panel Management',
      // 'Focused PHDV',
      // 'Follow-Up',
      // 'Follow Up',
    ],
  },
  'complete-clinical-note': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: [
      'Enrollment',
      'Comprehensive PHDV',
      'Panel Management ',
      'Focused PHDV',
      'Follow-Up',
      'Follow Up',
    ],
  },
  'complete-clinical-visit-note': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: [
      'Enrollment',
      'Comprehensive PHDV',
      'Panel Management ',
      'Focused PHDV',
      'Follow-Up',
      'Follow Up',
    ],
  },
  'import-assessment-data-into-athena-hpi': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: [
      'Inbound',
      'Panel Management ',
      'Focused PHDV',
    ],
  },
  assessment: {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  import: {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  'care-gaps-reviewed-and-addressed': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  'clinical-interventions-reviewed-and-addressed': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  'complete-medication-reconciliation': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  'review-and-enter-results-and-vitals': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  'review-results-and-vitals': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
  'submit-care-plan': {
    requiredForVisitCompletion: [],
    requiredForWorkplanCompletion: true,
  },
}
