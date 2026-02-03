import { BiometricData } from '@/types/data'

const validationDictionary: { [key: string]: { min: number; max: number } } = {
  Glucose__c: { min: 30.0, max: 1000 },
  Blood_Urea_Nitrogen__c: { min: 1.0, max: 120 },
  Creatinine__c: { min: 0.1, max: 80 },
  eGFR__c: { min: 1.0, max: 180 },
  Cystatin_C__c: { min: 0.05, max: 10 },
  Sodium__c: { min: 100.0, max: 200 },
  Potassium__c: { min: 1.0, max: 10 },
  Chloride__c: { min: 50.0, max: 200 },
  Phosphorus__c: { min: 0.5, max: 10 },
  Bicarbonate__c: { min: 8.0, max: 45 },
  Calcium_Total__c: { min: 5.0, max: 16 },
  Corrected_Calcium__c: { min: 5.0, max: 16 },
  Protein_Total__c: { min: 3.0, max: 12 },
  Albumin__c: { min: 0.5, max: 20 },
  Alkaline_Phosphatase__c: { min: 5.0, max: 1000 },
  AST__c: { min: 0.0, max: 400 },
  ALT__c: { min: 0.0, max: 400 },
  Vitamin_D3__c: { min: 1.0, max: 500 },
  Vitamin_D2__c: { min: 1.0, max: 500 },
  Magnesium_Mg__c: { min: 0.1, max: 12 },
  Ionized_Calcium__c: { min: 1.0, max: 15 },
  Uric_Acid__c: { min: 0.5, max: 30 },
  White_Blood_Cell_Count__c: { min: 0.0, max: 150 },
  Red_Blood_Cell__c: { min: 1.5, max: 10 },
  Hemoglobin_Hgb__c: { min: 0.5, max: 30 },
  Hematocrit_Hct__c: { min: 10.0, max: 90 },
  Mean_Corpuscular_Volume__c: { min: 40.0, max: 180 },
  Mean_Corpuscular_Hemoglobin__c: { min: 10.0, max: 65 },
  Mean_Corpuscular_Hb_Concentration__c: { min: 18.0, max: 55 },
  Red_Blood_Cell_Distribution_Width__c: { min: 8.0, max: 35 },
  Platelet_Count__c: { min: 1.0, max: 10000 },
  Neutrophil_Absolute_Count__c: { min: 0.1, max: 25 },
  Lymphocyte_Absolute_Count__c: { min: 0.1, max: 25 },
  Monocyte_Absolute_Count__c: { min: 0.1, max: 25 },
  Eosinophil_Absolute__c: { min: 0.1, max: 25 },
  Basophil_Absolute__c: { min: 0.1, max: 25 },
  Immature_Granulocyte_Absolute__c: { min: 0.1, max: 25 },
  Total_Cholesterol_TChol__c: { min: 30.0, max: 4000 },
  HDL__c: { min: 1.0, max: 200 },
  LDL__c: { min: 0.0, max: 1000 },
  Triglycerides_TG__c: { min: 0.0, max: 5000 },
  Protein_and_Creatinine_Urine__c: { min: 0.0, max: 10000 },
  Albumin_Creatinine_Ratio_Urine__c: { min: 0.0, max: 10000 },
  HbA1c__c: { min: 0.0, max: 20 },
  Fructosamine__c: { min: 100.0, max: 400 },
  C_Peptide__c: { min: 0.1, max: 20 },
  TSH__c: { min: 0.0, max: 120 },
  Thyroxine_T4__c: { min: 0.0, max: 20 },
  Triiodothyronine_T3__c: { min: 1.0, max: 500 },
  Parathyrin__c: { min: 1.0, max: 3000 },
  Iron__c: { min: 1.0, max: 3000 },
  Ferritin__c: { min: 1.0, max: 3000 },
  Total_Iron_Binding_Capacity__c: { min: 1.0, max: 3000 },
  Transferrin__c: { min: 1.0, max: 1000 },
  Iron_Saturation__c: { min: 1.0, max: 500 },
  Reticulocyte_Count__c: { min: 0.0, max: 50 },
  Vitamin_B12__c: { min: 0.0, max: 5000 },
  Folate__c: { min: 0.0, max: 5000 },
  BNP__c: { min: 0.0, max: 2000 },
  Nt_Pro_BNP__c: { min: 0.0, max: 2000 },
  Troponin_T__c: { min: 0.0, max: 500 },
  INR__c: { min: 0.0, max: 50 },
  Prothrombin_Time__c: { min: 0.0, max: 50 },
  D_Dimer__c: { min: 0.0, max: 50 },
  Tacrolimus__c: { min: 0.0, max: 500 },
  LVEF__c: { min: 10.0, max: 80 },
}
type FormSpec = {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
}

export const resloveValidation = (data: FormSpec[]) => {
  return data.map((field) => {
    if (validationDictionary[field.key]) {
      field.validation = validationDictionary[field.key]
    }
    return field
  })
}
