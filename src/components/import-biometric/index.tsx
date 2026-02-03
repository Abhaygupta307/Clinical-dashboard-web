import { Fragment, useEffect, useMemo, useState } from 'react'
import { RadioAdvance, RadioAdvanceItem } from '../ui/radio-advance'
// @monogram/ui import removed
import { ChevronRight } from 'lucide-react'
import { fieldsCategoryMapping } from '@/statics/biometric-results'
import { VitalsBIOMETRIC_FIELDS, cn, removeDuplicateFields, vitalsFieldsWithId } from '@/libs/utils'
import { useBiometricResultsQuery } from '@/services/biometric-results-query'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { BiometricData } from '@/types/data'
import { useImportHPI, useImportHPIActions } from './context'
import { ImportButton } from './import-button'
import { SelectedRecords } from './selected-records'
import { TableDrawer } from './table-drawer'
import { Provider as ImportHPIDraftProvider } from './draft-context'
import { Transition } from '@headlessui/react'
import { getValidData } from './utils'

const ImportBiometric = ({
  selectedImportOption,
  selectImportOption,
  onCancel,
}: {
  selectedImportOption: string
  selectImportOption: (value: string) => void
  onCancel?: () => void
}) => {
  const [openImportDrawer, setOpenImportDrawer] = useState(false)
  const patientId = useSelector((state: RootState) => state.patient.id)

  const importHPI = useImportHPI()
  const importHPIActions = useImportHPIActions()

  const biometricFields = useMemo(
    () =>
      Array.from(
        new Set([
          ...Object.values(fieldsCategoryMapping)
            .flat()
            .map((e) => e.key),
          'CreatedDate',
        ])
      ),
    [fieldsCategoryMapping]
  )

  const labsResultQuery = useBiometricResultsQuery({
    patientId: patientId!,
    fields: biometricFields,
    type: 'labs',
  })

  const vitalsResultQuery = useBiometricResultsQuery({
    patientId: patientId!,
    fields: removeDuplicateFields(VitalsBIOMETRIC_FIELDS).map(
      (field) => field.key
    ),
    type: 'vitals',
  })

  const validLabsData = useMemo(() => {
    return getValidData(labsResultQuery.data ?? [])
  }, [labsResultQuery.data])

  const validVitalsData = useMemo(() => {
    return getValidData(vitalsResultQuery.data ?? [])
  }, [vitalsResultQuery.data])

  const lastThreeMonths = useMemo(() => {
    const filteredData = validLabsData
    const filteredDataVital = validVitalsData

    return [filteredData?.slice(0, 3), filteredDataVital?.slice(0, 1)]
  }, [validLabsData, validVitalsData])

  useEffect(() => {
    if (selectedImportOption) return

    if (
      labsResultQuery.status == 'success' &&
      vitalsResultQuery.status === 'success'
    ) {
      const el = document.querySelector(
        '[for="Auto import"]'
      ) as HTMLLabelElement
      el?.click()
    }
  }, [labsResultQuery.status, vitalsResultQuery.status, selectedImportOption])

  const handleSelectImportOption = (value: string) => {
    // due to UX change from client, disable this preselect logic
    // if (value === 'auto') {
    //   importHPIActions.setSelectedLabRecords(
    //     lastThreeMonths[0] as BiometricData[]
    //   )
    //   importHPIActions.setSelectedVitalRecords(
    //     lastThreeMonths[1] as BiometricData[]
    //   )
    // }

    importHPIActions.setImportMethod(value as 'manual' | 'auto')
    selectImportOption(value)
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {labsResultQuery.isLoading ? (
        <div className="h-[140px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
      ) : (
        <>
          <RadioAdvance
            defaultValue={selectedImportOption}
            onValueChange={handleSelectImportOption}
          >
            <RadioAdvanceItem
              value="auto"
              label="Auto import"
              description="Last 3 records for all the Labs and last record of Vitals will be selected to import."
              showChildren={false}
            ></RadioAdvanceItem>
            <RadioAdvanceItem
              value="manual"
              label="Manual import"
              description="Manually select records to import"
              showChildren={selectedImportOption === 'manual'}
            >
              <Button
                variant="link"
                onClick={(e) => {
                  setOpenImportDrawer(true)
                }}
                className="z-10 ml-auto gap-0 mt-1.5 absolute right-2 top-3"
              >
                Select records
                <ChevronRight className="h-5 w-5" />
              </Button>
              <SelectedRecords />
            </RadioAdvanceItem>
          </RadioAdvance>

          <div className="mt-2 space-x-2">
            <ImportButton onCancel={onCancel} />
          </div>
        </>
      )}
      <Transition
        as={Fragment}
        show={openImportDrawer}
        enter="transform transition duration-300 ease-in-out"
        enterFrom="translate-x-[800px]"
        enterTo="translate-x-0"
        leave="transform transition duration-300 ease-in-out"
        leaveFrom="translate-x-0"
        leaveTo="translate-x-[800px]"
      >
        <div
          className={cn(
            // 'absolute inset-0 top-[44px] bg-white z-[100] transition duration-300 ease-in-out flex flex-col',
            // openImportDrawer
            //   ? 'opacity-100 translate-x-0'
            //   : 'opacity-100 pointer-events-none translate-x-[800px]'
            'absolute inset-0 top-[44px] bg-white z-[100] flex flex-col'
          )}
        >
          <ImportHPIDraftProvider>
            <TableDrawer
              onClose={() => setOpenImportDrawer(false)}
              vitalsData={validVitalsData}
              vitalsLoading={
                vitalsResultQuery.isLoading || vitalsResultQuery.isFetching
              }
              labsData={validLabsData}
              labsLoading={
                labsResultQuery.isLoading || labsResultQuery.isFetching
              }
              defaultSelectedLabs={importHPI.selectedLabRecords}
              defaultSelectedVitals={importHPI.selectedVitalRecords}
            />
          </ImportHPIDraftProvider>
        </div>
      </Transition>
    </div>
  )
}

export default ImportBiometric

