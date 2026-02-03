import React, { useContext, useEffect } from 'react'
import { egfrColorCoding, getGfrCondition } from '@/libs/utils'
import BiometricGraph from '../biometric-graph'
import { format } from 'date-fns'
import { PatientContext } from '@/providers/patient-provider'
import useFetch from '@/hooks/useFetch'
import { BiometricData } from '@/types/data'
import { LabsBIOMETRIC_FIELDS } from '@/libs/utils'

const RECORD_TYPE = 'labs'
const BiometricLabs = () => {
  const { sfPatientId } = useContext(PatientContext)
  const createApiUrl = (patientId: string) => {
    const baseUrl = '/api/biometric-labs'
    const biometricParams =
      LabsBIOMETRIC_FIELDS.map(
        (field) => `biometricFields=${encodeURIComponent(field.key)}`
      ).join('&') + '&biometricFields=CreatedDate'
    return `${baseUrl}?patientId=${encodeURIComponent(
      patientId
    )}&${biometricParams}&recordType=${RECORD_TYPE}`
  }

  const apiUrl = sfPatientId ? createApiUrl(sfPatientId) : ''
  const { data, isLoading, refresh } = useFetch<BiometricData[]>(
    apiUrl,
    'json',
    false
  )

  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  if (isLoading) {
    return (
      <div className="h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  const LabsData = data?.[0] ?? {
    values: {} as Record<string, string | undefined>,
  }
  return (
    <div className="m-4 mr-[6px] pb-12 flex flex-col gap-[10px] overflow-x-hidden overflow-y-auto max-h-[280px] scroll-area">
      <div className="w-[calc(100%-32px)] left-4 h-[40px] bg-white/50 flex bottom-0 absolute backdrop-blur-[2px] z-50"></div>
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer ${
          LabsData.values.eGFRN__c &&
          egfrColorCoding[
            getGfrCondition(Number(LabsData.values.eGFRN__c) ?? 0)
          ]
        }`}
        title="eGFR"
        value={LabsData.values.eGFRN__c ?? ''}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`bg-white flex-1 min-w-[155px] hover:cursor-pointer`}
        condition="skip"
        title="Creatinine in Serum Plasma (SCr)"
        value={LabsData.values.CreatinineN__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Potassium"
        condition="skip"
        value={LabsData.values.PotassiumN__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Bicarbonate (CO2)"
        condition="skip"
        value={LabsData.values.BicarbonateN__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Albumin (Serum)"
        condition="skip"
        value={LabsData.values.Albumin_Serum__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Vitamin D3 (25-OH)"
        condition="skip"
        value={LabsData.values.Vitamin_D3__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Parathyroid Hormone (PTH), Intact"
        condition="skip"
        value={LabsData.values.Parathyrin__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Albumin/Creatinine Ratio, Urine (uACR)"
        condition="skip"
        value={LabsData.values.Albumin_Creatinine_Ratio_Urine__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Hemoglobin A1c (A1c)"
        condition="skip"
        value={LabsData.values.HbA1cN__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Glucose"
        condition="skip"
        value={LabsData.values?.GlucoseN__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="LDL"
        condition="skip"
        value={LabsData.values.LDL__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        condition="skip"
        title="Triglycerides"
        value={LabsData.values.Triglycerides_TG__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        condition="skip"
        title="White Blood Cell (WBC) Count"
        value={LabsData.values.White_Blood_Cell_Count__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Hemoglobin"
        condition="skip"
        value={LabsData.values.Hemoglobin_Hgb__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Iron"
        condition="skip"
        value={LabsData.values.Iron__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Ferritin"
        condition="skip"
        value={LabsData.values.Ferritin__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Total Iron Binding Capacity (TIBC)"
        condition="skip"
        value={LabsData.values.Total_Iron_binding_capacity_TIBC__c ?? '-'}
        state={'same'}
        lastUpdate={
          LabsData.values.CreatedDate
            ? format(new Date(LabsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
    </div>
  )
}
export default BiometricLabs

