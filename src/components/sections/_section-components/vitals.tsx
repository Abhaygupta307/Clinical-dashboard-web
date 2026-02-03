import AddBiometric from '@/components/add-biometric'
import EditBiometric from '@/components/edit-biometric'
import { GeneralDataTable } from '@/components/table/general-data-table'
import { vitalsColumns } from '@/components/vitals/column'
import useFetch from '@/hooks/useFetch'
import { removeDuplicateFields, VitalsBIOMETRIC_FIELDS } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { useSiteState } from '@/providers/site-provider'
import { RootState } from '@/redux/store'
import { VitalsBiometricData } from '@/types/data'
// @monogram/ui import removed
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
} from 'react'
import { useSelector } from 'react-redux'

const RECORD_TYPE = 'vitals'

export type VitalsHandle = {
  refresh: () => void
}

type VitalsProps = {
  onDataChange?: (data: VitalsBiometricData[]) => void
}

const Vitals = forwardRef<VitalsHandle, VitalsProps>((props, ref) => {
  const { featureFlags } = useSiteState()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const [editingData, setEditingData] =
    React.useState<VitalsBiometricData | null>(null)
  const [editFormOpen, setEditFormOpen] = React.useState<boolean>(false)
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

  useImperativeHandle(ref, () => ({
    refresh: () => {
      fetchBiometricData()
    },
  }))

  useEffect(() => {
    if (sfPatientId) {
      fetchBiometricData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  // if (error) throw new Error('error fetch admission')
  const validData = useMemo(() => {
    return (data ?? [])
      .filter((data) => data.date !== '')
      .sort(
        (a: any, b: any) =>
          new Date(b.date).getTime() - new Date(a.date).getTime() ||
          new Date(b.values.CreatedDate).getTime() -
            new Date(a.values.CreatedDate).getTime()
      )
      .map((d) => ({ ...d, date: d.date.split(' ')[0] }))
  }, [data])

  useEffect(() => {
    if (props.onDataChange) {
      props.onDataChange(validData)
    }
  }, [props.onDataChange, validData])

  const handleEditClick = useCallback((rowData: VitalsBiometricData) => {
    setEditFormOpen(true)
    setEditingData(rowData)
  }, [])

  const handleEditComplete = useCallback(() => {
    setEditFormOpen(false)
    setEditingData(null)
    fetchBiometricData()
  }, [])
  const { columns, transformData } = useMemo(() => {
    return vitalsColumns(validData, sfPatientId || '', handleEditClick)
  }, [validData, sfPatientId, handleEditClick])

  const transformedData = useMemo(() => {
    return transformData(validData)
  }, [transformData, validData])
  if (isLoading) {
    return (
      <div className="h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }
  return (
    <>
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
              {!featureFlags?.ENABLE_NEW_PAGE_HEADER && (
                <AddBiometric only="vitals" onSubmitted={fetchBiometricData} />
              )}

              <Drawer
                direction="right"
                open={editFormOpen}
                onOpenChange={setEditFormOpen}
                dismissible={false}
              >
                <EditBiometric
                  only="vitals"
                  onSubmitted={handleEditComplete}
                  editData={editingData}
                  isEditMode={editFormOpen}
                  onCancel={() => setEditFormOpen(false)}
                  asChild
                />
              </Drawer>
            </div>
            {data && data.length > 0 ? (
              <GeneralDataTable
                columns={columns}
                loadingType="skeleton"
                className="max-h-[752px] show-horizontal-scroll table-head table-head-main overflow-y-auto"
                data={transformedData || []}
                isLoadingData={isLoading}
                manualSorting={false}
                stickyLeftColumn={1}
                stickyLeftSpaces={[0]}
              />
            ) : null}
          </div>
        </CardContent>
      </Card>
    </>
  )
})

Vitals.displayName = 'Vitals'

export default Vitals

