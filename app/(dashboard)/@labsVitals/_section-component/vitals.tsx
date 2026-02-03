import React, { useContext, useEffect } from 'react'
import { Card, CardContent } from '@monogram/ui'
import { GeneralDataTable } from '@/components/table/general-data-table'
import { PatientContext } from '@/providers/patient-provider'
import useFetch from '@/hooks/useFetch'
import { VitalsBiometricData } from '@/types/data'
import { removeDuplicateFields, VitalsBIOMETRIC_FIELDS } from '@/libs/utils'
import { vitalsColumns } from '@/components/vitals/column'
import AddBiometric from '@/components/add-biometric'

const RECORD_TYPE = 'vitals'
const Vitals = () => {
  const { sfPatientId } = useContext(PatientContext)

  const { data, isLoading, refresh } = useFetch<VitalsBiometricData[]>(
    `/api/biometric-labs?patientId=${sfPatientId}`,
    'json',
    false,
    {},
    'POST'
  )

  const fetchBiometricData = () => {
    const biometricPayload = removeDuplicateFields(VitalsBIOMETRIC_FIELDS).map(
      (field) => field.key
    )
    biometricPayload.push('CreatedDate')
    refresh({ biometricFields: biometricPayload, recordType: RECORD_TYPE })
  }

  useEffect(() => {
    if (sfPatientId) {
      fetchBiometricData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  if (isLoading) {
    return (
      <div className="h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }
  // if (error) throw new Error('error fetch admission')
  const validData = (data ?? [])
    .filter((data) => data.date !== '')
    .sort(
      (a: any, b: any) =>
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        new Date(b.values.CreatedDate).getTime() -
          new Date(a.values.CreatedDate).getTime()
    )
    .map((d) => ({ ...d, date: d.date.split(' ')[0] }))
  const { columns, transformData } = vitalsColumns(validData, sfPatientId)
  const transformedData = transformData(validData ?? [])

  return (
    <Card
      id="vitals"
      className="bg-white w-full border-0 shadow-none text-dark-green p-4"
    >
      <CardContent className="flex flex-col gap-1 p-0">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="text-dark-green text-base font-semibold">
              Vitals
            </div>
            <AddBiometric only="vitals" onSubmitted={fetchBiometricData} />
          </div>
          {data && data.length > 0 ? (
            <GeneralDataTable
              columns={columns}
              loadingType="skeleton"
              className="max-h-[752px] show-horizontal-scroll table-head table-head-main overflow-y-auto"
              data={transformedData || []}
              isLoadingData={isLoading}
              defaultSort={[{ id: 'date', desc: true }]}
              manualSorting={false}
              stickyLeftColumn={1}
              stickyLeftSpaces={[0]}
            />
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

export default Vitals
