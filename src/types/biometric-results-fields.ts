import { BiometricData } from './data'

export interface ChemistryBiometricFields {
  Blood_Urea_NitrogenN__c?: string
  Cystatin_C__c?: string
  SodiumN__c?: string
  ChlorideN__c?: string
  Phosphorus__c?: string
  Calcium_Total__c?: string
  Corrected_Calcium__c?: string
  Protein_Total__c?: string
  Alkaline_Phosphatase__c?: string
  AST__c?: string
  ALT__c?: string
  Vitamin_D2__c?: string
  Magnesium_Mg__c?: string
  Ionized_Calcium__c?: string
  Uric_Acid__c?: string
  Glucose_Fasting__c?: string
}

export interface CompleteBloodCount {
  Red_Blood_Cell__c?: string
  Hematocrit_HctN__c?: string
  Mean_Corpuscular_Volume__c?: string
  Mean_Corpuscular_Hemoglobin__c?: string
  Mean_Corpuscular_Hb_Concentration__c?: string
  Red_Blood_Cell_Distribution_Width__c?: string
  Platelet_Count__c?: string
  Neutrophil_Absolute_Count__c?: string
  Lymphocyte_Absolute_Count__c?: string
  Monocyte_Absolute_Count__c?: string
  Eosinophil_Absolute__c?: string
  Basophil_Absolute__c?: string
  Immature_Granulocyte_Absolute__c?: string
}

export interface LipidsBiometricFields {
  Total_Cholesterol_TChol__c?: string
  HDL__c?: string
  LDL__c?: string
}

export interface UrineBiometricFields {
  Creatinine_Urine__c?: string
  Protein_Total_Urine__c?: string
  Albumin_Creatinine_Ratio_Urine__c?: string
  Protein_and_Creatinine_Urine__c?: string
  Urine_Color__c?: string
  Appearance__c?: string
  Specific_Gravity__c?: string
  pH__c?: string
  Protein__c?: string
  Occult_Blood__c?: string
  Ketones__c?: string
  Leukocyte_Esterase__c?: string
  Nitrite_Urine__c?: string
  Bilirubin__c?: string
  Urobilinogen_Semi_Qn__c?: string
  Microscopic_Examination__c?: string
  Albumin_Creatinine_Ratio_Urine_24hr__c?: string
  Glucose_Urine__c?: string
}

export interface PreventativeBiometricFields {
  Occult_Blood_Fecal__c?: string
  sDNA_FIT__c?: string
}

export interface MicroBiometricFields {
  Hep_B_Surface_Antibody__c?: string
  Hep_B_Total_Core_Antibody__c?: string
  Quantiferon_TB_Gold__c?: string
  HIV_1_2_Ab_and_HIV1_p24_Ag__c?: string
  Hep_C_Antibody_HCVAb__c?: string
}

export interface EndocrineBiometricFields {
  A1c_Point_of_Care_POC__c?: string
  Glucose_Management_Indicator_GMI__c?: string
  Glucose_Point_of_Care_POC__c?: string
  Fructosamine__c?: string
  C_Peptide__c?: string
  TSH__c?: string
  Thyroxine_T4__c?: string
  Triiodothyronine_T3__c?: string
}

export interface AnemiaBiometricFields {
  Transferrin__c?: string
  Iron_Saturation_TSatN__c?: string
  Reticulocyte_Count__c?: string
  Vitamin_B12__c?: string
  Folate__c?: string
}

export interface CardiacBiometricFields {
  BNP__c?: string
  Nt_Pro_BNP__c?: string
  Troponin_T__c?: string
}

export interface CoagulationBiometricFields {
  INR__c?: string
  Prothrombin_Time__c?: string
  D_Dimer__c?: string
}

export interface DrugDosingBiometricFields {
  Tacrolimus__c?: string
}

export interface CardiologyImagingBiometricFields {
  LVOT_Diam__c?: string
  RVOT_Diam__c?: string
  LA_AP_Systole__c?: string
  LVIDd_Minor_Axis__c?: string
  LVIDm_S__c?: string
  LVPWd__c?: string
  IVSd__c?: string
  LVEF__c?: string
  LV_Fractional_Shortening__c?: string
  ECHO_Overall_Study_Observation__c?: string
}

export interface PulmonarySpirometryBiometricFields {
  Spirometry_Testing_Interpretation__c?: string
  FVC__c?: string
  FVC_Quality__c?: string
  FVC_LLN__c?: string
  FVC_Percent_Predicted__c?: string
  FEV_1__c?: string
  FEV_1_Quality__c?: string
  FEV_1_LLN__c?: string
  FEV_1_Percent_Predicted__c?: string
  FEV_1_FVC__c?: string
  FEV_1_FVC_LLN__c?: string
  FEV_1_FVC_Percent_Predicted__c?: string
}

export interface PulmonaryFunctionBiometricFields {
  Pulmonary_Function_Test_Panel__c?: string
  VC_Pre_BD__c?: string
  VC_Post_BD__c?: string
  FRC_Pre_BD__c?: string
  FRC_Post_BD__c?: string
  Residual_Volume_Pre_Bronchodilation__c?: string
  Residual_Volume_Post_Bronchodilation__c?: string
  Total_Lung_Capacity_Pre_BD__c?: string
  Total_Lung_Capacity_Post_BD__c?: string
  Residual_Volume_Total_Capacity_Pre_BD__c?: string
  Residual_Volume_Total_Capacity_Post_BD__c?: string
  Inspiratory_Gas_Flow_Max_Pre_BD__c?: string
  Inspiratory_Gas_Flow_Max_Post_BD__c?: string
  Maximum_Expiratory_Pressure_Pre_BD__c?: string
  Maximum_Expiratory_Pressure_Post_BD__c?: string
  Maximum_Inspiratory_Pressure_Pre_BD__c?: string
  Maximum_Inspiratory_Pressure_Post_BD__c?: string
  Airway_Resistance_Pre_Bronchodilation__c?: string
  Airway_Resistance_Post_BD__c?: string
  Spirometry_Panel__c?: string
  Vital_Capacity__c?: string
  Forced_Vital_Capacity__c?: string
  Forced_Vital_Capacity_Post_BD__c?: string
  Forced_Vital_Capacity_Pre_BD__c?: string
  Respiratory_Rate_at_Maximum_Vol_Vent__c?: string
  Inspiratory_Capacity_Spirometry__c?: string
  Inspiratory_Capacity_BS_Ins_Cap_Pre_Op__c?: string
  Inspiratory_Capacity_Measured_Predicted__c?: string
  Spirometry_Study__c?: string
  FVC_Pre_Predicted__c?: string
  FVC_Post_Predicted__c?: string
  FVC_Change__c?: string
  FEV1_Pre__c?: string
  FEV1_Post__c?: string
  FEV1_LLN__c?: string
  FEV1_Pre_Predicted__c?: string
  FEV1_Post_Predicted__c?: string
  FEV1_Change__c?: string
  FEV1_FVC_Pre__c?: string
  FEV1_FVC_LLN__c?: string
  FEV1_FVC_LLN_Change__c?: string
  FEF_25_75__c?: string
  PEF__c?: string
  FEV1_FVC_Post__c?: string
  TLC_LLN__c?: string
  TLC_Pre_Predicted__c?: string
  VC_LLN__c?: string
  VC_Pre_Predicted__c?: string
  ERV_Pre__c?: string
  RV_LLN__c?: string
  RV_Pre_Predicted__c?: string
  RV_TLC_LLN__c?: string
  RV_TLC_Pre_Predicted__c?: string
  DLCO_Pre__c?: string
  DLCO_LLN__c?: string
  DLCO_Pre_Predicted__c?: string
  DLCOcor_Pre__c?: string
  DLCOcor_LLN__c?: string
  DLCOcor_Pre_Predicted__c?: string
}

export type PulmonaryImagingBiometricFields =
  PulmonarySpirometryBiometricFields & PulmonaryFunctionBiometricFields

export interface PreventativeImagingBiometricFields {
  Mammogram__c?: string
  Mammogram_Reason_For_Study__c?: string
  Mammogram_Impression__c?: string
  Mammogram_Recommendation__c?: string
  Mammogram_Conclusion__c?: string
  Bone_Mineral_Density_DXA__c?: string
  DXA_Femur_T_Score__c?: string
  DXA_Hip_T_Score__c?: string
  Right_Eye__c?: string
  Left_Eye__c?: string
  Colonoscopy__c?: string
  Flexible_Sigmoidoscopy__c?: string
  CT_Colonography__c?: string
  Prostate_Specific_Antigen_PSA__c?: string
}

export interface BiometricFieldsInterface {
  label: string
  key: keyof BiometricData['values']
  unit?: string
  decimal?: number
  type?: string
  options?: string[]
  validation?: any
  category?: string
}
