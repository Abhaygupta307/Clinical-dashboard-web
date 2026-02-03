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
} from '@/libs/biometric-fields'
import { VitalsBIOMETRIC_FIELDS } from '@/libs/utils'
import { BiometricData } from '@/types/data'

export const fieldsCategoryMapping: {
  [category: string]: {
    label: string
    key: keyof BiometricData['values']
    unit?: string
    decimal?: number
    type?: string
    options?: string[]
    validation?: any
    category?: string
    skipForm?: boolean
  }[]
} = {
  Chemistry: biometricResultsChemistryFields,
  'Compact View': biometricResultsCompactViewFields,
  'Complete Blood Count': biometricResultsCompleteBloodCountFields,
  Lipids: biometricResultsLipidsFields,
  Urine: biometricResultsUrineFields,
  Preventative: biometricResultsPreventativeFields,
  Micro: biometricResultsMicroFields,
  Endocrine: biometricResultsEndocrineFields,
  Anemia: biometricResultsAnemiaFields,
  Cardiac: biometricResultsCardiacFields,
  Coagulation: biometricResultsCoagulationFields,
  'Drug Dosing': biometricResultsDrugDosingFields,
  'Cardiology Imaging': biometricResultsCardiologyImagingFields,
  'Pulmonary Spirometry': biometricResultsPulmonarySpirometryFields,
  'Pulmonary Function': biometricResultsPulmonaryFunctionFields,
  'Preventative Imaging': biometricResultsPreventativeImagingFields,
}

type BiometricValueKey = keyof BiometricData['values']

export const getBiometricField = (
  key: BiometricValueKey
): { label: string; unit: string; order?: number } => {
  const vitalsFields = VitalsBIOMETRIC_FIELDS?.map((item, index) => ({
    ...item,
    order: index,
  }))?.find((field) => field.key === key)

  if (vitalsFields) {
    return {
      label: vitalsFields?.label || key,
      unit: vitalsFields?.unit || '',
      order: vitalsFields?.order,
    }
  }

  const labsFields = Object.values(fieldsCategoryMapping)
    .flat()
    ?.map((item, index) => ({
      ...item,
      order: index,
    }))
    ?.find((field) => field.key === key)

  return {
    label: labsFields?.label || key,
    unit: labsFields?.unit || '',
    order: labsFields?.order,
  }
}
