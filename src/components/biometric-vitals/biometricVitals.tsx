import React, { useContext, useEffect } from 'react'
import BiometricGraph from '../biometric-graph'
import { format } from 'date-fns'
import { PatientContext } from '@/providers/patient-provider'
import useFetch from '@/hooks/useFetch'
import { VitalsBiometricData } from '@/types/data'
import {
  VitalsBIOMETRIC_FIELDS,
  WeightColorCoding,
  getNewBpCondition,
  getWeightCondition,
} from '@/libs/utils'

const RECORD_TYPE = 'vitals'
const BiometricVitalsData = () => {
  const { sfPatientId } = useContext(PatientContext)
  const createApiUrl = (patientId: string) => {
    const baseUrl = '/api/biometric-labs'
    const biometricParams =
      VitalsBIOMETRIC_FIELDS.map(
        (field) => `biometricFields=${encodeURIComponent(field.key)}`
      ).join('&') + '&biometricFields=CreatedDate'

    return `${baseUrl}?patientId=${encodeURIComponent(
      patientId
    )}&${biometricParams}&recordType=${RECORD_TYPE}`
  }

  const apiUrl = sfPatientId ? createApiUrl(sfPatientId) : ''
  const { data, isLoading, refresh } = useFetch<VitalsBiometricData[]>(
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

  const VitalsData = data?.[0] ?? {
    values: {} as Record<string, string | undefined>,
  }

  return (
    <div className="m-4 mr-[6px] pb-12 flex flex-col gap-[10px] overflow-x-hidden overflow-y-auto max-h-[280px] scroll-area">
      <div className="w-[calc(100%-32px)] left-4 h-[40px] bg-white/50 flex bottom-0 absolute backdrop-blur-[2px] z-50"></div>
      <BiometricGraph
        // onClick={() => biometricAction('bp')}
        className="flex-1 min-w-[155px] hover:cursor-pointer"
        title="Blood Pressure"
        state="same"
        value={
          (VitalsData.values.BP__c?.trim() ?? '') === '/'
            ? ''
            : VitalsData.values.BP__c ?? ''
        }
        condition={getNewBpCondition(
          (VitalsData.values.BP__c?.trim() ?? '') === '/'
            ? ''
            : VitalsData.values.BP__c ?? ''
        )}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Location"
        value={VitalsData.values.Location__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Position"
        value={VitalsData.values.Position__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Cuff Size"
        value={VitalsData.values.Cuff_Size__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Blood Pressure Time"
        value={VitalsData.values.Date_Time_BP_Taken__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Pulse"
        value={VitalsData.values.Pulse__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />

      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="O2 sat"
        value={VitalsData.values.O2_Sat__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Respiratory Rate"
        condition="skip"
        value={VitalsData.values.Respiratory_Rate__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Height"
        value={VitalsData.values.Height_Feet_Inches__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        // onClick={() => biometricAction('weight')}
        className={`flex-1 min-w-[155px] hover:cursor-pointer ${
          VitalsData.values.Weight__c &&
          WeightColorCoding[
            getWeightCondition(Number(VitalsData.values.Weight__c) || 0)
          ]
        }`}
        title="Weight"
        state="same"
        value={String(VitalsData.values.Weight__c || '')}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="BMI"
        value={VitalsData.values.BMI__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer `}
        title="Pain Scale"
        value={VitalsData.values.Pain_Scale_Assessment_1_10__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Unable to obtain Blood Pressure"
        condition="skip"
        value={VitalsData.values.Unable_to_Obtain_Blood_Pressure__c ?? '-'}
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
      <BiometricGraph
        className={`flex-1 min-w-[155px] hover:cursor-pointer`}
        title="Reason_Unable_to_Obtain_Blood_Pressure__c"
        condition="skip"
        value={
          VitalsData.values.Reason_Unable_to_Obtain_Blood_Pressure__c ?? '-'
        }
        state={'same'}
        lastUpdate={
          VitalsData.values.CreatedDate
            ? format(new Date(VitalsData.values.CreatedDate), 'MM/dd/yy')
            : 'N/A'
        }
      />
    </div>
  )
}
export default BiometricVitalsData

