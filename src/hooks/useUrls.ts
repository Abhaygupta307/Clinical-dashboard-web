import { useSiteState } from '@/providers/site-provider'
import { useMemo } from 'react'

export const useUrls = () => {
  const { siteSettings } = useSiteState()

  const sfUrl = useMemo(
    () => ({
      biometric: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Biometrics__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      admission: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Admissions__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      visit: (jobId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/sked__Job__c/${jobId}/view`,
      patient: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/view`,
      allTasks: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/runtime_sales_activities/activityViewAll.app?parentRecordId=${patientId}`,
      task: (taskId: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Task/${taskId}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      gaps: (id: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/CareGap/${id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      allergies: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Allergy_Intolerance_Patients/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      allVisit: () =>
        `${siteSettings?.SF_BASE_URL}/lightning/o/sked__Job__c/list?filterName=00B8Z00000G2KaMUAV`,
      cmrDocument: (docId: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Comprehensive_Medication_Review__c/${docId}/related/AttachedContentDocuments/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      carePlan: (patientId: string, carePlanId?: string) => {
        if (!carePlanId)
          return `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Care_Plans__r/view`
        else
          return `${siteSettings?.SF_BASE_URL}/lightning/r/Care_Plan__c/${carePlanId}/view`
      },
      clinicalIntervention: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Case_Rounds__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      newClinicalIntervention: (goalAssignmentId: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/GoalAssignment/${goalAssignmentId}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      socialDeterminant: (Id: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/CareBarrier/${Id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview `,
      socialDeterminantReferral: (Id: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Referrals__c/${Id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview `,
      pathwayGoals: (Id: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/GoalAssignment/${Id}/view?ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview`,
      admissionHistory: (Id: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Admission__c/${Id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      assessmentUrl: (patientId: string, questionSetId?: string) =>
        `${siteSettings?.SF_ASSESSMENT_URL}?patient_id=${patientId}${
          questionSetId ? `&questionSetId=${questionSetId}` : ''
        }`,
      buildAthenaDeeplink: (athenaID: string, athenaDepartment: string) =>
        `${siteSettings?.ATHENA_BASE_URL}/1/1/login/startoidc.esp?IDP=${siteSettings?.ATHENA_HUB_OKTA_ID}&DEEPLINK=1&DEPARTMENTID=${
          athenaDepartment || '14'
        }&TARGETURL=%2F${siteSettings?.ATHENA_CONTEXT_ID}%2F1%2Fclinicals%2Fcharttabs.esp%3FPATIENTID%3D${athenaID}`,
      carePlanHistory: (patientId: string) => {
        return `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/ProcessSteps/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`
      },
      athenaOrderDeeplink: (Id: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Athena_Orders__c/${Id}/view`,
      biometricDetail: (id: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Biometrics__c/${id}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      consentBanner: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Consents__r/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
      clinicianSafetyLevel: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList18&force__recordId=${patientId}&ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview&uid=1743153126512`,
      clinicianSafetyNote: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList16&force__recordId=${patientId}&ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview&uid=1743153338516`,
      clinicalNote: (patientId: string) =>
        `${siteSettings?.SF_COMMUNITY_BASE_URL}/Assessments/s/clinical-note?patient_id=${patientId}`,
      reviewMedication: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList&force__recordId=${patientId}&ws=%2Flightning%2Fr%2FAccount%2F0014y00002PuFuuAAF%2Fview&uid=1747232999307`,
      obtainConsent: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Account/${patientId}/related/Consents__r/view?ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview`,
      patientClinicalIntervention: (patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/cmp/force__dynamicRelatedListViewAll?force__flexipageId=Patient_Console1&force__cmpId=lst_dynamicRelatedList21&force__recordId=${patientId}&ws=%2flightning%2fr%2fAccount%2f${patientId}%2fview&uid=1749561293896`,
      careGoalsAssessment: (assessmentId: string, patientId: string) =>
        `${siteSettings?.SF_BASE_URL}/lightning/r/Assessment/${assessmentId}/view?ws=%2Flightning%2Fr%2FAccount%2F${patientId}%2Fview`,
    }),
    [siteSettings]
  )

  return { sfUrl }
}
