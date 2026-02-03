import { LabResultCategories } from '@/statics/constants'
import { BiometricData } from '@/types/data'

export const biometricResultsCompactViewFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  { label: 'eGFR', type: 'number', key: 'eGFRN__c', unit: ' mL/min/1.73' },
  {
    label: 'Creatinine in Serum Plasma (SCr)',
    type: 'number',
    key: 'CreatinineN__c',
    unit: ' mg/dL',
    decimal: 2,
  },
  {
    label: 'Potassium',
    type: 'number',
    key: 'PotassiumN__c',
    unit: ' mmol/L',
    decimal: 1,
    validation: { min: 1.0, max: 10.0 },
  },
  {
    label: 'Bicarbonate (CO2)',
    type: 'number',
    key: 'BicarbonateN__c',
    unit: ' mmol/L',
    validation: { min: 0, max: 75 },
  },
  {
    label: 'Albumin (Serum)',
    type: 'number',
    key: 'Albumin_Serum__c',
    unit: ' g/dL',
    decimal: 1,
    validation: { min: 0.5, max: 20.0 },
  },
  {
    label: 'Vitamin D3 (25-OH)',
    type: 'number',
    key: 'Vitamin_D3__c',
    unit: ' ng/mL',
  },
  {
    label: 'Parathyroid Hormone (PTH), Intact',
    type: 'number',
    key: 'Parathyrin__c',
    unit: ' pg/mL',
  },
  {
    label: 'Albumin/Creatinine Ratio, Urine (uACR)',
    type: 'number',
    key: 'Albumin_Creatinine_Ratio_Urine__c',
    unit: ' mg/g',
    validation: { min: 0, max: 10000 },
  },
  {
    label: 'Hemoglobin A1c (A1c)',
    type: 'number',
    key: 'HbA1cN__c',
    unit: ' % mg/dL',
    decimal: 1,
    validation: { min: 0, max: 20 },
  },
  {
    label: 'A1c, Point of Care (POC)',
    type: 'number',
    key: 'A1c_Point_of_Care_POC__c',
    unit: ' %',
    decimal: 1,
    validation: { min: 0, max: 20 },
  },
  { label: 'Glucose', type: 'number', key: 'GlucoseN__c', unit: ' mg/dL' },
  { label: 'LDL', type: 'number', key: 'LDL__c', unit: ' mg/dL' },
  {
    label: 'Triglycerides',
    type: 'number',
    key: 'Triglycerides_TG__c',
    unit: ' mg/dL',
  },
  {
    label: 'White Blood Cell (WBC) Count',
    type: 'number',
    key: 'White_Blood_Cell_Count__c',
    unit: ' x10e3/uL',
    decimal: 1,
  },
  {
    label: 'Hemoglobin',
    type: 'number',
    key: 'Hemoglobin_Hgb__c',
    unit: ' g/dL',
    decimal: 1,
  },
  {
    label: 'Iron',
    type: 'number',
    key: 'Iron__c',
    unit: ' ug/dL',
    validation: { min: 1, max: 3000 },
  },
  {
    label: 'Ferritin',
    type: 'number',
    key: 'Ferritin__c',
    unit: ' ng/mL',
    validation: { min: 1, max: 3000 },
  },
  {
    label: 'Total Iron Binding Capacity (TIBC)',
    type: 'number',
    key: 'Total_Iron_binding_capacity_TIBC__c',
    unit: ' ug/dL',
    validation: { min: 1, max: 3000 },
  },
]

export const biometricResultsChemistryFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    label: 'eGFR',
    type: 'number',
    key: 'eGFRN__c',
    unit: ' mL/min/1.73',
    category: LabResultCategories.Chemistry,
    validation: { min: 1.0, max: 180 },
  },
  {
    label: 'Creatinine in Serum Plasma (SCr)',
    type: 'number',
    key: 'CreatinineN__c',
    unit: ' mg/dL',
    decimal: 2,
    category: LabResultCategories.Chemistry,
    validation: { min: 0.1, max: 80 },
  },
  {
    label: 'Potassium',
    type: 'number',
    key: 'PotassiumN__c',
    unit: ' mmol/L',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 1.0, max: 10 },
  },
  {
    label: 'Bicarbonate (CO2)',
    type: 'number',
    key: 'BicarbonateN__c',
    unit: ' mmol/L',
    category: LabResultCategories.Chemistry,
    validation: { min: 8.0, max: 45 },
  },
  {
    label: 'Albumin (Serum)',
    type: 'number',
    key: 'Albumin_Serum__c',
    unit: ' g/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 0.5, max: 20.0 },
  },
  {
    label: 'Vitamin D3 (25-OH)',
    type: 'number',
    key: 'Vitamin_D3__c',
    unit: ' ng/mL',
    category: LabResultCategories.Chemistry,
    validation: { min: 1.0, max: 500 },
  },
  {
    label: 'Glucose',
    type: 'number',
    key: 'GlucoseN__c',
    unit: ' mg/dL',
    category: LabResultCategories.Chemistry,
    validation: { min: 30, max: 1000 },
  },
  {
    category: LabResultCategories.Chemistry,
    label: 'Glucose, Point of Care (POC)',
    type: 'number',
    key: 'Glucose_Point_of_Care_POC__c',
    unit: ' mg/dL',
    validation: { min: 30, max: 1000 },
  },
  {
    label: 'Glucose, Fasting',
    type: 'number',
    key: 'Glucose_Fasting__c',
    unit: ' mg/dL',
    category: LabResultCategories.Chemistry,
    validation: { min: 30, max: 1000 },
  },
  {
    label: 'Blood Urea Nitrogen',
    type: 'number',
    key: 'Blood_Urea_NitrogenN__c',
    unit: ' mg/dL',
    category: LabResultCategories.Chemistry,
    validation: { min: 1.0, max: 120 },
  },
  {
    label: 'Cystatin C',
    type: 'number',
    key: 'Cystatin_C__c',
    unit: ' mg/L',
    decimal: 2,
    category: LabResultCategories.Chemistry,
    validation: { min: 0.05, max: 10 },
  },
  {
    label: 'Sodium',
    type: 'number',
    key: 'SodiumN__c',
    unit: ' mmol/L',
    category: LabResultCategories.Chemistry,
    validation: { min: 100.0, max: 200 },
  },
  {
    label: 'Chloride',
    type: 'number',
    key: 'ChlorideN__c',
    unit: ' mmol/L',
    category: LabResultCategories.Chemistry,
    validation: { min: 50.0, max: 200 },
  },
  {
    label: 'Phosphorus',
    type: 'number',
    key: 'Phosphorus__c',
    unit: ' mg/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 0.5, max: 10 },
  },
  {
    label: 'Calcium Total',
    type: 'number',
    key: 'Calcium_Total__c',
    unit: ' mg/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 5.0, max: 16 },
  },
  {
    label: 'Corrected Calcium',
    type: 'number',
    key: 'Corrected_Calcium__c',
    unit: ' mg/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 5.0, max: 16 },
  },
  {
    label: 'Protein Total',
    type: 'number',
    key: 'Protein_Total__c',
    unit: ' g/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 3.0, max: 12 },
  },
  {
    label: 'Alkaline Phosphatase',
    type: 'number',
    key: 'Alkaline_Phosphatase__c',
    unit: ' IU/L',
    category: LabResultCategories.Chemistry,
    validation: { min: 5.0, max: 1000 },
  },
  {
    label: 'AST',
    type: 'number',
    key: 'AST__c',
    unit: ' IU/L',
    category: LabResultCategories.Chemistry,
    validation: { min: 0.0, max: 400 },
  },
  {
    label: 'ALT',
    type: 'number',
    key: 'ALT__c',
    unit: ' IU/L',
    category: LabResultCategories.Chemistry,
    validation: { min: 0.0, max: 400 },
  },
  {
    label: 'Vitamin D2',
    type: 'number',
    key: 'Vitamin_D2__c',
    unit: ' ng/mL',
    category: LabResultCategories.Chemistry,
    validation: { min: 1.0, max: 500 },
  },
  {
    label: 'Magnesium',
    type: 'number',
    key: 'Magnesium_Mg__c',
    unit: ' mg/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 0.1, max: 12 },
  },
  {
    label: 'Ionized Calcium',
    type: 'number',
    key: 'Ionized_Calcium__c',
    unit: ' mg/dL',
    decimal: 2,
    category: LabResultCategories.Chemistry,
    validation: { min: 1.0, max: 15 },
  },
  {
    label: 'Uric Acid',
    type: 'number',
    key: 'Uric_Acid__c',
    unit: ' mg/dL',
    decimal: 1,
    category: LabResultCategories.Chemistry,
    validation: { min: 0.5, max: 30 },
  },
]

export const biometricResultsCompleteBloodCountFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Red Blood Cell',
    type: 'number',
    key: 'Red_Blood_Cell__c',
    unit: ' x10e6/uL',
    decimal: 2,
    validation: { min: 1.5, max: 10.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'White Blood Cell (WBC) Count',
    type: 'number',
    key: 'White_Blood_Cell_Count__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.0, max: 150.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Hemoglobin',
    type: 'number',
    key: 'Hemoglobin_Hgb__c',
    unit: ' g/dL',
    decimal: 1,
    validation: { min: 0.5, max: 30.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Hematocrit',
    type: 'number',
    key: 'Hematocrit_HctN__c',
    unit: ' %',
    decimal: 1,
    validation: { min: 10.0, max: 90.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Mean Corpuscular Volume',
    type: 'number',
    key: 'Mean_Corpuscular_Volume__c',
    unit: ' fL',
    validation: { min: 40.0, max: 180.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Mean Corpuscular Hemoglobin',
    type: 'number',
    key: 'Mean_Corpuscular_Hemoglobin__c',
    unit: ' pg',
    decimal: 1,
    validation: { min: 10.0, max: 65.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Mean Corpuscular Hb Concentration',
    type: 'number',
    key: 'Mean_Corpuscular_Hb_Concentration__c',
    unit: ' g/dL',
    decimal: 1,
    validation: { min: 18.0, max: 55.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Red Blood Cell Distribution Width',
    type: 'number',
    key: 'Red_Blood_Cell_Distribution_Width__c',
    unit: ' %',
    decimal: 1,
    validation: { min: 8.0, max: 35.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Platelet Count',
    type: 'number',
    key: 'Platelet_Count__c',
    unit: ' x10e3/uL',
    validation: { min: 1.0, max: 10000.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Neutrophil Absolute Count',
    type: 'number',
    key: 'Neutrophil_Absolute_Count__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.1, max: 25.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Lymphocyte Absolute Count',
    type: 'number',
    key: 'Lymphocyte_Absolute_Count__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.1, max: 25.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Monocyte Absolute Count',
    type: 'number',
    key: 'Monocyte_Absolute_Count__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.1, max: 25.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Eosinophil Absolute',
    type: 'number',
    key: 'Eosinophil_Absolute__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.1, max: 25.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Basophil Absolute',
    type: 'number',
    key: 'Basophil_Absolute__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.1, max: 25.0 },
  },
  {
    category: LabResultCategories.CompleteBloodCount,
    label: 'Immature Granulocyte Absolute',
    type: 'number',
    key: 'Immature_Granulocyte_Absolute__c',
    unit: ' x10e3/uL',
    decimal: 1,
    validation: { min: 0.1, max: 25.0 },
  },
]

export const biometricResultsLipidsFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Lipids,
    label: 'Total Cholesterol',
    type: 'number',
    key: 'Total_Cholesterol_TChol__c',
    unit: ' mg/dL',
    validation: { min: 30, max: 4000 },
  },
  {
    category: LabResultCategories.Lipids,
    label: 'HDL',
    type: 'number',
    key: 'HDL__c',
    unit: ' mg/dL',
    validation: { min: 1, max: 200 },
  },
  {
    category: LabResultCategories.Lipids,
    label: 'LDL',
    type: 'number',
    key: 'LDL__c',
    unit: ' mg/dL',
    validation: { min: 0, max: 1000 },
  },
  {
    category: LabResultCategories.Lipids,
    label: 'Triglycerides',
    type: 'number',
    key: 'Triglycerides_TG__c',
    unit: ' mg/dL',
    validation: { min: 0, max: 5000 },
  },
]

export const biometricResultsUrineFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Urine,
    label: 'Creatinine Urine',
    type: 'number',
    key: 'Creatinine_Urine__c',
    unit: ' mg/dL',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Protein Total Urine',
    type: 'number',
    key: 'Protein_Total_Urine__c',
    unit: ' mg/dL',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Albumin/Creatinine Ratio, Urine (uACR)',
    type: 'number',
    key: 'Albumin_Creatinine_Ratio_Urine__c',
    unit: ' mg/g',
    validation: { min: 0, max: 10000 },
  },
  {
    category: LabResultCategories.Urine,
    label: 'Albumin Creatinine Ratio, Urine 24hr',
    type: 'number',
    key: 'Albumin_Creatinine_Ratio_Urine_24hr__c',
    unit: ' mg/g',
    validation: { min: 0, max: 10000 },
  },
  {
    category: LabResultCategories.Urine,
    label: 'Glucose, Urine',
    type: 'text',
    key: 'Glucose_Urine__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Protein and Creatinine Urine (uPCR)',
    type: 'number',
    key: 'Protein_and_Creatinine_Urine__c',
    unit: ' ug/mL',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Urine Color',
    type: 'text',
    key: 'Urine_Color__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Appearance',
    type: 'text',
    key: 'Appearance__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Specific Gravity',
    type: 'number',
    key: 'Specific_Gravity__c',
    decimal: 3,
  },
  {
    category: LabResultCategories.Urine,
    label: 'pH',
    type: 'number',
    key: 'pH__c',
    decimal: 1,
  },
  {
    category: LabResultCategories.Urine,
    label: 'Protein',
    type: 'text',
    key: 'Protein__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Occult Blood',
    type: 'text',
    key: 'Occult_Blood__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Ketones',
    type: 'text',
    key: 'Ketones__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Leukocyte Esterase',
    type: 'text',
    key: 'Leukocyte_Esterase__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Nitrite Urine',
    type: 'text',
    key: 'Nitrite_Urine__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Bilirubin',
    type: 'text',
    key: 'Bilirubin__c',
  },
  {
    category: LabResultCategories.Urine,
    label: 'Urobilinogen Semi Qn',
    type: 'number',
    key: 'Urobilinogen_Semi_Qn__c',
    unit: ' mg/dL',
    decimal: 1,
  },
  {
    category: LabResultCategories.Urine,
    label: 'Microscopic Examination',
    type: 'text',
    key: 'Microscopic_Examination__c',
  },
]

export const biometricResultsPreventativeFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Preventative,
    label: 'Occult Blood Fecal',
    type: 'text',
    key: 'Occult_Blood_Fecal__c',
  },
  {
    category: LabResultCategories.Preventative,
    label: 'sDNA FIT',
    type: 'text',
    key: 'sDNA_FIT__c',
  },
  {
    category: LabResultCategories.Preventative,
    label: 'Prostate-Specific Antigen (PSA)',
    type: 'number',
    unit: ' ng/mL',
    key: 'Prostate_Specific_Antigen_PSA__c',
    decimal: 1,
    validation: { min: 0.0, max: 25000.0 },
  },
]

export const biometricResultsMicroFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Micro,
    label: 'Hep B Surface Antibody',
    type: 'text',
    key: 'Hep_B_Surface_Antibody__c',
  },
  {
    category: LabResultCategories.Micro,
    label: 'Hep B Total Core Antibody',
    type: 'text',
    key: 'Hep_B_Total_Core_Antibody__c',
  },
  {
    category: LabResultCategories.Micro,
    label: 'QuantiFERON TB Gold',
    type: 'text',
    key: 'Quantiferon_TB_Gold__c',
  },
  {
    category: LabResultCategories.Micro,
    label: 'HIV 1 2 Ab and HIV1 p24 Ag',
    type: 'text',
    key: 'HIV_1_2_Ab_and_HIV1_p24_Ag__c',
  },
  {
    category: LabResultCategories.Micro,
    label: 'Hep C Antibody HCVAb',
    type: 'text',
    key: 'Hep_C_Antibody_HCVAb__c',
  },
]

export const biometricResultsEndocrineFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Endocrine,
    label: 'Hemoglobin A1c (A1c)',
    type: 'number',
    key: 'HbA1cN__c',
    unit: ' % mg/dL',
    decimal: 1,
    validation: { min: 0, max: 20 },
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'A1c, Point of Care (POC)',
    type: 'number',
    key: 'A1c_Point_of_Care_POC__c',
    unit: ' %',
    decimal: 1,
    validation: { min: 0, max: 20 },
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'Glucose Management Indicator (GMI)',
    type: 'number',
    key: 'Glucose_Management_Indicator_GMI__c',
    unit: ' %',
    decimal: 1,
    validation: { min: 0, max: 20 },
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'Parathyroid Hormone (PTH), Intact',
    type: 'number',
    key: 'Parathyrin__c',
    unit: ' pg/mL',
    validation: { min: 1, max: 3000 },
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'Fructosamine',
    type: 'number',
    key: 'Fructosamine__c',
    unit: ' umol/L',
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'C Peptide',
    type: 'number',
    key: 'C_Peptide__c',
    unit: ' ng/mL',
    decimal: 1,
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'TSH',
    type: 'number',
    key: 'TSH__c',
    unit: ' uIU/mL',
    decimal: 1,
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'Thyroxine T4',
    type: 'number',
    key: 'Thyroxine_T4__c',
    unit: ' ng/dL',
    decimal: 2,
  },
  {
    category: LabResultCategories.Endocrine,
    label: 'Triiodothyronine T3',
    type: 'number',
    key: 'Triiodothyronine_T3__c',
    unit: ' ng/dL',
  },
]

export const biometricResultsAnemiaFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Anemia,
    label: 'Transferrin',
    type: 'number',
    key: 'Transferrin__c',
    unit: ' mg/dL',
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Iron Saturation',
    type: 'number',
    key: 'Iron_Saturation_TSatN__c',
    unit: ' %',
    validation: { min: 1, max: 500 },
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Reticulocyte Count',
    type: 'number',
    key: 'Reticulocyte_Count__c',
    unit: ' %',
    decimal: 1,
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Vitamin B12',
    type: 'number',
    key: 'Vitamin_B12__c',
    unit: ' pg/mL',
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Folate',
    type: 'number',
    key: 'Folate__c',
    unit: ' ng/mL',
    decimal: 1,
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Iron',
    type: 'number',
    key: 'Iron__c',
    unit: ' ug/dL',
    validation: { min: 1, max: 3000 },
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Ferritin',
    type: 'number',
    key: 'Ferritin__c',
    unit: ' ng/mL',
    validation: { min: 1, max: 3000 },
  },
  {
    category: LabResultCategories.Anemia,
    label: 'Total Iron Binding Capacity (TIBC)',
    type: 'number',
    key: 'Total_Iron_binding_capacity_TIBC__c',
    unit: ' ug/dL',
    validation: { min: 1, max: 3000 },
  },
]

export const biometricResultsCardiacFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Cardiac,
    label: 'BNP',
    type: 'number',
    key: 'BNP__c',
    unit: ' pg/mL',
    decimal: 1,
  },
  {
    category: LabResultCategories.Cardiac,
    label: 'Nt Pro BNP',
    type: 'number',
    key: 'Nt_Pro_BNP__c',
    unit: ' pg/mL',
  },
  {
    category: LabResultCategories.Cardiac,
    label: 'Troponin T',
    type: 'number',
    key: 'Troponin_T__c',
    unit: ' ng/L',
  },
]

export const biometricResultsCoagulationFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.Coagulation,
    label: 'INR',
    type: 'number',
    key: 'INR__c',
    decimal: 1,
  },
  {
    category: LabResultCategories.Coagulation,
    label: 'Prothrombin Time',
    type: 'number',
    key: 'Prothrombin_Time__c',
    unit: ' sec',
    decimal: 1,
  },
  {
    category: LabResultCategories.Coagulation,
    label: 'D Dimer',
    type: 'number',
    key: 'D_Dimer__c',
    unit: ' mg/L',
    decimal: 2,
  },
]

export const biometricResultsDrugDosingFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.DrugDosing,
    label: 'Tacrolimus',
    type: 'number',
    key: 'Tacrolimus__c',
    unit: ' ng/mL',
    decimal: 1,
  },
]

export const biometricResultsCardiologyImagingFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LVOT Diameter',
    type: 'number',
    key: 'LVOT_Diam__c',
    unit: ' cm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'RVOT Diameter',
    type: 'number',
    key: 'RVOT_Diam__c',
    unit: ' cm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LA AP Systole',
    type: 'number',
    key: 'LA_AP_Systole__c',
    unit: ' mm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LVIDd Minor Axis',
    type: 'number',
    key: 'LVIDd_Minor_Axis__c',
    unit: ' cm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LVIDm S',
    type: 'number',
    key: 'LVIDm_S__c',
    unit: ' cm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LVPWd',
    type: 'number',
    key: 'LVPWd__c',
    unit: ' mm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'IVSd',
    type: 'number',
    key: 'IVSd__c',
    unit: ' mm',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LVEF',
    type: 'number',
    key: 'LVEF__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'LV Fractional Shortening',
    type: 'number',
    key: 'LV_Fractional_Shortening__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.CardiologyImaging,
    label: 'ECHO Overall Study Observation',
    key: 'ECHO_Overall_Study_Observation__c',
    type: 'text',
  },
]

export const biometricResultsPulmonarySpirometryFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'Spirometry Testing Interpretation',
    type: 'select',
    key: 'Spirometry_Testing_Interpretation__c',
    options: [
      'Normal Spirometry',
      'Possible Restriction',
      'Mild Obstruction',
      'Moderate Obstruction',
      'Severe Obstruction',
      'Very Severe Obstruction',
      'Poor Quality - No Interpretation',
    ],
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FVC',
    type: 'number',
    key: 'FVC__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FVC (Quality)',
    type: 'select',
    options: [
      'A - Very Good',
      'B - Good',
      'C - Acceptable',
      'D - Sufficient',
      'E1 - Insufficient',
      'E2 - Insufficient',
      'F - Not usable',
      'U - Usable',
    ],
    key: 'FVC_Quality__c',
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FVC LLN',
    type: 'number',
    key: 'FVC_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FVC Percent Predicted',
    type: 'number',
    key: 'FVC_Percent_Predicted__c',
    unit: ' %',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV1',
    type: 'number',
    key: 'FEV_1__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV 1 (Quality)',
    type: 'select',
    options: [
      'A - Very Good',
      'B - Good',
      'C - Acceptable',
      'D - Sufficient',
      'E1 - Insufficient',
      'E2 - Insufficient',
      'F - Not usable',
      'U - Usable',
    ],
    key: 'FEV_1_Quality__c',
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV1 LLN',
    type: 'number',
    key: 'FEV_1_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV1 Percent Predicted',
    type: 'number',
    key: 'FEV_1_Percent_Predicted__c',
    unit: ' %',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV1 FVC',
    type: 'number',
    key: 'FEV_1_FVC__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV1 FVC LLN',
    type: 'number',
    key: 'FEV_1_FVC_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonarySpirometry,
    label: 'FEV1 FVC Percent Predicted',
    type: 'number',
    key: 'FEV_1_FVC_Percent_Predicted__c',
    unit: ' %',
    decimal: 2,
  },
]

export const biometricResultsPulmonaryFunctionFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FVC Pre',
    type: 'number',
    key: 'Forced_Vital_Capacity_Pre_BD__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FVC Post',
    type: 'number',
    key: 'Forced_Vital_Capacity_Post_BD__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FVC Pre % Predicted ',
    type: 'number',
    key: 'FVC_Pre_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FVC Post % Predicted',
    type: 'number',
    key: 'FVC_Post_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FVC % Change',
    type: 'number',
    key: 'FVC_Change__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1 Pre',
    type: 'number',
    key: 'FEV1_Pre__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1 Post',
    type: 'number',
    key: 'FEV1_Post__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1 LLN',
    type: 'number',
    key: 'FEV1_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1 Pre % Predicted',
    type: 'number',
    key: 'FEV1_Pre_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1 Post % Predicted',
    type: 'number',
    key: 'FEV1_Post_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1 % Change',
    type: 'number',
    key: 'FEV1_Change__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1/FVC Pre',
    type: 'number',
    key: 'FEV1_FVC_Pre__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1/FVC Post',
    type: 'number',
    key: 'FEV1_FVC_Post__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1/FVC LLN',
    type: 'number',
    key: 'FEV1_FVC_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEV1/FVC LLN % Change',
    type: 'number',
    key: 'FEV1_FVC_LLN_Change__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'FEF 25-75%',
    type: 'number',
    key: 'FEF_25_75__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'PEF',
    type: 'number',
    key: 'PEF__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'TLC Pre BD',
    type: 'number',
    key: 'Total_Lung_Capacity_Pre_BD__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'TLC LLN',
    type: 'number',
    key: 'TLC_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'TLC Pre % Predicted',
    type: 'number',
    key: 'TLC_Pre_Predicted__c',
    unit: '%',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'VC Pre BD',
    type: 'number',
    key: 'Vital_Capacity__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'VC LLN',
    type: 'number',
    key: 'VC_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'VC Pre % Predicted',
    type: 'number',
    key: 'VC_Pre_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'ERV Pre',
    type: 'number',
    key: 'ERV_Pre__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'RV Pre BD',
    type: 'number',
    key: 'Residual_Volume_Pre_Bronchodilation__c',
    unit: ' L',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'RV LLN',
    type: 'number',
    key: 'RV_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'RV Pre % Predicted ',
    type: 'number',
    key: 'RV_Pre_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'RV/TLC Pre BD',
    type: 'number',
    key: 'Residual_Volume_Total_Capacity_Pre_BD__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'RV/TLC LLN',
    type: 'number',
    key: 'RV_TLC_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'RV/TLC Pre % Predicted',
    type: 'number',
    key: 'RV_TLC_Pre_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'DLCO Pre',
    type: 'number',
    key: 'DLCO_Pre__c',
    unit: ' cm3/min/mm[Hg]',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'DLCO LLN',
    type: 'number',
    key: 'DLCO_LLN__c',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'DLCO Pre % Predicted',
    type: 'number',
    key: 'DLCO_Pre_Predicted__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'DLCOcor Pre',
    type: 'number',
    key: 'DLCOcor_Pre__c',
    unit: ' cm3/min/mm[Hg]',
    decimal: 2,
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'DLCOcor LLN',
    type: 'number',
    key: 'DLCOcor_LLN__c',
    unit: ' %',
  },
  {
    category: LabResultCategories.PulmonaryFunction,
    label: 'DLCOcor Pre % Predicted',
    type: 'number',
    key: 'DLCOcor_Pre_Predicted__c',
    unit: ' %',
  },
]

export const biometricResultsPreventativeImagingFields: {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
  skipForm?: boolean
}[] = [
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Mammogram',
    type: 'select',
    options: ['Completed'],
    key: 'Mammogram__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Mammogram Reason For Study',
    type: 'text',
    key: 'Mammogram_Reason_For_Study__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Mammogram Impression',
    type: 'text',
    key: 'Mammogram_Impression__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Mammogram Recommendation',
    type: 'text',
    key: 'Mammogram_Recommendation__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Mammogram Conclusion',
    type: 'text',
    key: 'Mammogram_Conclusion__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Bone Mineral Density DXA',
    key: 'Bone_Mineral_Density_DXA__c',
    type: 'select',
    options: ['Completed'],
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'DXA Femur T Score',
    type: 'number',
    key: 'DXA_Femur_T_Score__c',
    decimal: 1,
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'DXA Hip T Score',
    type: 'number',
    key: 'DXA_Hip_T_Score__c',
    decimal: 1,
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Right Eye',
    type: 'text',
    key: 'Right_Eye__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Left Eye',
    type: 'text',
    key: 'Left_Eye__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Colonoscopy',
    type: 'select',
    options: ['Completed'],
    key: 'Colonoscopy__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'Flexible Sigmoidoscopy',
    type: 'select',
    options: ['Completed'],
    key: 'Flexible_Sigmoidoscopy__c',
  },
  {
    category: LabResultCategories.PreventativeImaging,
    label: 'CT Colonography',
    type: 'select',
    options: ['Completed'],
    key: 'CT_Colonography__c',
  },
]
