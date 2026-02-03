import AddBiometric from '@/components/add-biometric'
import { labColumns } from '@/components/labs/column'
import { GeneralDataTable } from '@/components/table/general-data-table'
import useFetch from '@/hooks/useFetch'
import {
  cn,
  debounce,
  LabsBIOMETRIC_FIELDS,
  removeDuplicateFields,
} from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { LabResultCategories } from '@/statics/constants'
import { BiometricData } from '@/types/data'
import { faFileCircleInfo } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Card,
  CardContent,
  ResponsiveTablist,
  SearchBar,
  Tabs,
  TabsContent,
} from '@monogram/ui'
import React, { useContext, useEffect } from 'react'

const RECORD_TYPE = 'labs'
const Labs = () => {
  const { sfPatientId } = useContext(PatientContext)
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false)
  const [selectedLabView, setSelectedLabView] =
    React.useState<string>('Compact View')
  const [selectedCategory, setSelectedCategory] =
    React.useState<LabResultCategories>()
  const [search, setSearch] = React.useState<string>('')

  const { data, isLoading, refresh } = useFetch<BiometricData[]>(
    `/api/biometric-labs?patientId=${sfPatientId}`,
    'json',
    false,
    {},
    'POST'
  )

  useEffect(() => {
    setIsRefreshing(true)
    if (selectedLabView === 'Compact View') setSelectedCategory(undefined)
    if (selectedLabView !== 'Compact View')
      setSelectedCategory(LabResultCategories.Chemistry)
    setTimeout(() => {
      setIsRefreshing(false)
    }, 2000)
  }, [selectedLabView])

  const fetchBiometricData = () => {
    const biometricPayload = removeDuplicateFields(LabsBIOMETRIC_FIELDS).map(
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

  // if (error) throw new Error('error fetch labs')

  if (isLoading) {
    return (
      <div className="h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }
  const validData = (data ?? [])
    .filter((data) => data.date !== '')
    .sort(
      (a: any, b: any) =>
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        new Date(b.values.CreatedDate).getTime() -
          new Date(a.values.CreatedDate).getTime()
    )
    .map((d) => ({ ...d, date: d.date.split(' ')[0] }))
  const { columns, transformData } = labColumns(
    validData,
    sfPatientId,
    selectedCategory,
    search
  )
  const transformedData = transformData(validData)

  return (
    <Card
      id="labs"
      className="bg-white w-full border-0 shadow-none text-dark-green p-4"
    >
      <CardContent className="flex flex-col gap-1 p-0">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="text-dark-green text-base font-semibold">Labs</div>
            <AddBiometric only="result" onSubmitted={fetchBiometricData} />
          </div>
          <Tabs
            value={selectedLabView}
            onValueChange={setSelectedLabView}
            className="border border-light-slate rounded-sm overflow-hidden"
          >
            <ResponsiveTablist
              tabs={['Compact View', 'All Categories']}
              onSelectedTab={setSelectedLabView}
            />
            <TabsContent value="All Categories">
              <div className="grid grid-cols-12 justify-between items-center px-2 py-4 ">
                <Tabs
                  value={selectedCategory}
                  onValueChange={(value) =>
                    setSelectedCategory(value as LabResultCategories)
                  }
                  className="border-none overflow-hidden col-span-7"
                >
                  <ResponsiveTablist
                    tabs={Object.values(LabResultCategories)}
                    onSelectedTab={(tab) =>
                      setSelectedCategory(tab as LabResultCategories)
                    }
                    variant="secondary"
                  />
                </Tabs>
                <div className="col-span-3 col-start-10 flex justify-end">
                  <SearchBar
                    search={debounce(setSearch, 500)}
                    className="w-full h-8"
                  />
                </div>
              </div>
            </TabsContent>
            <TabsContent
              value={selectedLabView}
              className={cn([
                'p-2',
                selectedLabView != 'Compact View' ? 'pt-0' : '',
              ])}
            >
              {data && data.length > 0 ? (
                <GeneralDataTable
                  columns={columns}
                  loadingType="skeleton"
                  className="max-h-[782px] show-horizontal-scroll table-head table-head-main overflow-y-auto"
                  data={
                    transformedData ? (isRefreshing ? [] : transformedData) : []
                  }
                  isLoadingData={isLoading || isRefreshing}
                  defaultSort={[{ id: 'date', desc: true }]}
                  manualSorting={false}
                  stickyLeftColumn={1}
                  stickyLeftSpaces={[0]}
                />
              ) : (
                <div className="mt-8">
                  <div className="flex flex-col gap-2 py-6 items-center">
                    <FontAwesomeIcon
                      icon={faFileCircleInfo}
                      className="text-meduim-warm-grey w-8 h-8"
                    />
                    <span>No biometrics data found.</span>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </CardContent>
    </Card>
  )
}

export default Labs
