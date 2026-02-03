import AddBiometric from '@/components/add-biometric'
import EditBiometric from '@/components/edit-biometric'
import { labColumns } from '@/components/labs/column'
import { SearchBar } from '@/components/searchbar'
import { GeneralDataTable } from '@/components/table/general-data-table'
import useFetch from '@/hooks/useFetch'
import {
  cn,
  debounce,
  LabsBIOMETRIC_FIELDS,
  removeDuplicateFields,
} from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { useSiteState } from '@/providers/site-provider'
import { RootState } from '@/redux/store'
import { LabResultCategories } from '@/statics/constants'
import { BiometricData } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Card, CardContent } from '@/components/ui/card'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import React, {
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useContext,
  useImperativeHandle,
  forwardRef,
} from 'react'
import { useSelector } from 'react-redux'
const RECORD_TYPE = 'labs'

export type LabsHandle = {
  refresh: () => void
}

type LabsProps = {
  onDataChange?: (data: BiometricData[]) => void
}

const Labs = forwardRef<LabsHandle, LabsProps>((props, ref) => {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { featureFlags } = useSiteState()
  const searchRef = useRef<any>()
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false)
  const [selectedLabView, setSelectedLabView] =
    React.useState<string>('Compact View')
  const [selectedCategory, setSelectedCategory] =
    React.useState<LabResultCategories>()
  const [search, setSearch] = React.useState<string>('')
  const [editingData, setEditingData] = React.useState<BiometricData | null>(
    null
  )
  const [editFormOpen, setEditFormOpen] = React.useState(false)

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
  }, [validData, props.onDataChange])

  const handleEditClick = useCallback((rowData: BiometricData) => {
    setEditFormOpen(true)
    setEditingData(rowData)
  }, [])

  const handleEditComplete = useCallback(() => {
    setEditFormOpen(false)
    setEditingData(null)
    fetchBiometricData()
  }, [])

  const { columns, transformData } = useMemo(() => {
    return labColumns(
      validData,
      sfPatientId || '',
      selectedCategory,
      search,
      handleEditClick
    )
  }, [validData, sfPatientId, selectedCategory, search, handleEditClick])

  const transformedData = useMemo(() => {
    return transformData(validData)
  }, [transformData, validData])

  if (isLoading) {
    return (
      <div className="h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  const handleTabChange = (value: string) => {
    if (search && searchRef.current) {
      searchRef.current?.setValue(search)
    }
    setSelectedLabView(value)
  }

  return (
    <>
      <Card
        id="labs"
        className="bg-white w-full border-0 shadow-none text-dark-green p-4"
      >
        <CardContent className="flex flex-col gap-1 p-0">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-dark-green text-base font-semibold">
                Labs
              </div>
              {!featureFlags?.ENABLE_NEW_PAGE_HEADER && (
                <AddBiometric only="result" onSubmitted={fetchBiometricData} />
              )}
              <Drawer
                direction="right"
                open={editFormOpen}
                onOpenChange={setEditFormOpen}
              >
                <DrawerTrigger asChild>
                  <EditBiometric
                    only="result"
                    onSubmitted={handleEditComplete}
                    editData={editingData}
                    isEditMode={editFormOpen}
                    onCancel={() => setEditFormOpen(false)}
                  />
                </DrawerTrigger>
              </Drawer>
            </div>

            <Tabs
              value={selectedLabView}
              onValueChange={handleTabChange}
              className="border border-light-slate rounded-sm overflow-hidden"
            >
              <ResponsiveTablist
                tabs={['Compact View', 'All Categories']}
                onSelectedTab={handleTabChange}
                className="!h-[53px] !border-b-2 !border-solid"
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
                    className="max-h-fit show-horizontal-scroll table-head table-head-main overflow-y-auto"
                    data={
                      transformedData
                        ? isRefreshing
                          ? []
                          : transformedData
                        : []
                    }
                    isLoadingData={isLoading || isRefreshing}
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
    </>
  )
})

Labs.displayName = 'Labs'

export default Labs

