'use client'

import useFetch from '@/hooks/useFetch'
import {
  allLabsAndVitals,
  featureFlag,
  getLabsCondition,
  getLatestBiometricValues,
  getVitalsCondition,
  labsFieldsWithId,
  vitalsFieldsWithId,
} from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { Biometric, BiometricLabsData, VitalsBiometricData } from '@/types/data'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import {
  lazy,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react'

const Button = lazy(() =>
  import('@monogram/ui').then((mod) => ({ default: mod.Button }))
)
const CardContainer = lazy(() =>
  import('@monogram/ui').then((mod) => ({ default: mod.CardContainer }))
)
const ResponsiveTablist = lazy(() =>
  import('@monogram/ui').then((mod) => ({ default: mod.ResponsiveTablist }))
)
const FilterPill = dynamic(() =>
  import('@monogram/ui').then((mod) => ({ default: mod.FilterPill }))
)
const Tabs = lazy(() =>
  import('@monogram/ui').then((mod) => ({ default: mod.Tabs }))
)
const TabsContent = lazy(() =>
  import('@monogram/ui').then((mod) => ({ default: mod.TabsContent }))
)

const BiometricGraph = lazy(() => import('@/components/biometric-graph'))
const BiometricTrend = dynamic(() => import('@/components/biometric-trend'), {
  ssr: false,
})

const TABS_WITH_TREND = ['Labs', 'Vitals', 'Trends']

function BiometricPage() {
  const [tabs, setTabs] = useState(['Labs'])
  const [selectedTab, setSelectedTab] = useState('Labs')
  const { sfPatientId, setCurrentView } = useContext(PatientContext)
  const { data, isLoading, error } = useFetch<Biometric>('/api/biometric')
  const containerRef = useRef<HTMLDivElement>(null)
  const [clinicalSelected, setClinicalSelected] = useState<any>([
    allLabsAndVitals[0],
  ])
  const [scrollPos, setScrollPos] = useState(0)
  const [maxScroll, setMaxScroll] = useState(150)
  const { push } = useRouter()

  const { data: labsData, refresh: LabsRefresh } = useFetch<
    BiometricLabsData[]
  >(`/api/biometric-labs?patientId=${sfPatientId}`, 'json', false, {}, 'POST')
  const { data: vitalsData, refresh: VitalRefresh } = useFetch<
    VitalsBiometricData[]
  >(`/api/biometric-labs?patientId=${sfPatientId}`, 'json', false, {}, 'POST')

  useEffect(() => {
    if (sfPatientId) {
      const biometricPayload = labsFieldsWithId.map((field) => field.key)
      biometricPayload.push('CreatedDate')
      LabsRefresh({ biometricFields: biometricPayload, recordType: 'labs' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  useEffect(() => {
    if (sfPatientId) {
      const biometricPayload = vitalsFieldsWithId.map((field) => field.key)
      biometricPayload.push('CreatedDate')
      VitalRefresh({ biometricFields: biometricPayload, recordType: 'vitals' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  const onResize = useCallback(() => {
    const max =
      (containerRef?.current?.scrollWidth || 0) -
      (containerRef?.current?.clientWidth || 0)
    setMaxScroll(max)
    setScrollPos(containerRef.current?.scrollLeft || 0)
  }, [])

  const biometricAction = useCallback((id: string) => {
    const selectedOption = allLabsAndVitals.find((e) => e.id === id)

    if (selectedOption) {
      setClinicalSelected([selectedOption])
    }

    setSelectedTab('Trends')
  }, [])

  const createUrl = useCallback((params: { [key: string]: string }) => {
    //get current url and params
    const currentUrl = new URL(window.location.href)
    const currentParams = currentUrl.searchParams
    //add new params
    for (const key in params) {
      currentParams.set(key, params[key])
    }
    //return new url
    return currentUrl.toString()
  }, [])

  useEffect(() => {
    if (
      ['true', '1', 'True', 'TRUE', true, 1].includes(
        process.env.NEXT_PUBLIC_SHOW_BIOMETRIC_TRENDS || ''
      )
    ) {
      setTabs(TABS_WITH_TREND)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [onResize])

  if (isLoading) {
    return (
      <div className="min-h-[300px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  if (error) throw new Error('fetch error')
  if (!data) return null
  const LabsData = getLatestBiometricValues(labsData ?? [])
  const VitalsData = getLatestBiometricValues(vitalsData ?? [])
  return (
    <CardContainer
      id="biometric"
      title="Clinical Overview"
      className="hovering-scroll"
    >
      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="border border-light-slate rounded-sm overflow-hidden"
      >
        <ResponsiveTablist tabs={tabs} onSelectedTab={setSelectedTab} />
        {tabs.includes('Labs') && (
          <TabsContent value="Labs" className="m-0 gap-4 relative">
            <div className="m-4 mr-[6px] pb-12 flex flex-col gap-[10px] overflow-x-hidden overflow-y-auto max-h-[280px] scroll-area">
              <div className="w-[calc(100%-32px)] left-4 h-[40px] bg-white/50 flex bottom-0 absolute backdrop-blur-[2px] z-50"></div>
              {labsFieldsWithId.map(({ key, label, id, unit }) => {
                const value = LabsData.values[key] ?? ''
                const { dynamicClass, state, condition } = getLabsCondition(
                  key,
                  value
                )
                return (
                  <BiometricGraph
                    key={id}
                    onClick={() => biometricAction(id)}
                    className={`flex-1 min-w-[155px] hover:cursor-pointer  ${dynamicClass}`}
                    title={label}
                    unit={value ? unit : ''}
                    value={value}
                    state={state}
                    condition={condition}
                    lastUpdate={
                      LabsData.lastUpdates[key]
                        ? format(
                            new Date(LabsData.lastUpdates[key]),
                            'MM/dd/yy'
                          )
                        : 'N/A'
                    }
                  />
                )
              })}
            </div>
          </TabsContent>
        )}
        {tabs.includes('Vitals') && (
          <TabsContent value="Vitals" className="m-0 gap-4 relative">
            <div className="m-4 mr-[6px] pb-12 flex flex-col gap-[10px] overflow-x-hidden overflow-y-auto max-h-[280px] scroll-area">
              <div className="w-[calc(100%-32px)] left-4 h-[40px] bg-white/50 flex bottom-0 absolute backdrop-blur-[2px] z-50"></div>
              {vitalsFieldsWithId.map(({ key, label, id }) => {
                const value = VitalsData?.values?.[key] ?? ''
                const { dynamicClass, state, condition, displayValue } =
                  getVitalsCondition(key, value)
                return (
                  <BiometricGraph
                    key={id}
                    onClick={() => biometricAction(id)}
                    className={`flex-1 min-w-[155px] hover:cursor-pointer   ${dynamicClass}`}
                    title={label}
                    value={displayValue}
                    state={state}
                    condition={condition}
                    lastUpdate={
                      VitalsData.lastUpdates[key]
                        ? format(
                            new Date(VitalsData.lastUpdates[key]),
                            'MM/dd/yy'
                          )
                        : 'N/A'
                    }
                  />
                )
              })}
            </div>
          </TabsContent>
        )}
        {process ? featureFlag('NEXT_PUBLIC_APP_URL', true) : 'asd'}

        {tabs.includes('Trends') && (
          <TabsContent value="Trends" className="m-0">
            <div className="p-4 flex flex-col gap-4">
              <div className="w-[134px]">
                <FilterPill
                  placeholder="Select"
                  pillType="filter"
                  label="Clinical Selection"
                  pillVariant="primary"
                  overrideLabel
                  value={clinicalSelected}
                  labelClassName="truncate"
                  pillClassName="max-w-[200px]"
                  containerClassName="w-fit"
                  onChange={(val) => {
                    setClinicalSelected(val)
                  }}
                  options={allLabsAndVitals}
                />
              </div>

              <BiometricTrend
                clinicalSelection={clinicalSelected[0]?.id}
                labsData={labsData ?? []}
                vitalsData={vitalsData ?? []}
              />
            </div>
          </TabsContent>
        )}
      </Tabs>
      <div className="flex gap-4 items-center mt-4">
        {sfPatientId && (
          <Button
            variant={'primary'}
            onClick={() => push(createUrl({ view: 'labs-vitals' }))}
          >
            More details
          </Button>
        )}
      </div>
    </CardContainer>
  )
}

export default BiometricPage
