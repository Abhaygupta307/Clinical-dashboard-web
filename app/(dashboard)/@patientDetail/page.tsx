'use client'
import {
  EmergencyContact,
  IExternalId,
  ReadMissionRisk,
  User,
} from '@/types/data'
import { differenceInYears } from 'date-fns/fp'
import { useContext, useEffect, useMemo, useState } from 'react'

import useFetch from '@/hooks/useFetch'
import { sfUrl } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
// import { faArrowsRotate } from '@fortawesome/pro-light-svg-icons'
// import {
//   faArrowUpRightFromSquare,
//   faEllipsis,
// } from '@fortawesome/pro-regular-svg-icons'

// import { faCircleExclamation } from '@fortawesome/pro-solid-svg-icons'
// import { Button, Card, CardContent, Chip } from '@monogram/ui'
import { useQuery } from '@tanstack/react-query'
import { differenceInCalendarDays, format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import Avatar from 'react-avatar'
import { usePatientDetail } from '@/hooks/usePatientDetail'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
const ProviderTool = dynamic(
  () => import('@/components/provider-tool').then((mod) => mod.ProviderTool),
  {
    ssr: false,
  }
)

const CopilotTool = dynamic(
  () => import('@/components/copilot-tool').then((mod) => mod.CopilotTool),
  {
    ssr: false,
  }
)
const DropdownMenuItem = dynamic(
  () =>
    import('@monogram/ui').then((module) => ({
      default: module.DropdownMenuItem,
    })),
  { ssr: false }
)
const DropdownMenu = dynamic(
  () => import('@monogram/ui').then((module) => module.DropdownMenu),
  { ssr: false }
)
const DropdownMenuTrigger = dynamic(
  () =>
    import('@monogram/ui').then((module) => ({
      default: module.DropdownMenuTrigger,
    })),
  { ssr: false }
)
const DropdownMenuContent = dynamic(
  () =>
    import('@monogram/ui').then((module) => ({
      default: module.DropdownMenuContent,
    })),
  { ssr: false }
)
const Drawer = dynamic(
  () => import('@monogram/ui').then((module) => module.Drawer),
  { ssr: false }
)
const DrawerTrigger = dynamic(
  () =>
    import('@monogram/ui').then((module) => ({
      default: module.DrawerTrigger,
    })),
  { ssr: false }
)

function PatientDetail() {
  const query = useSearchParams()
  const {
    sfPatientId,
    currentView,
    setSfPatientId,
    setPatientDetail,
    setPodContextData,
    setPatientFetchError,
    setCarePlanStatus,
  } = useContext(PatientContext)
  const { data, isLoading, error } = usePatientDetail()

  const [isCopilotOpen, setCopilotOpen] = useState(false)
  const [emergencyData, setEmergencyData] = useState<EmergencyContact | null>(
    null
  )
  const [currentTab, setCurrentTab] = useState(query.get('view') || 'dashboard')
  const [readmissionData, setReadmissionRiskData] =
    useState<ReadMissionRisk | null>(null)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const { data: externalPatientId, refresh } = useFetch<IExternalId>(
    '/api/external-id?patientId=' + data?.patientId,
    'json',
    false
  )

  useEffect(() => {
    if (error) {
      setPatientFetchError(error)
      return
    }
    if (data) {
      if (data && data.patientId) {
        refresh()
        const intervalId = setInterval(() => {
          if (window.clarity) {
            window.clarity?.('set', 'patient-id', data.patientId)
            clearInterval(intervalId)
          }
        }, 5000)

        getReadmissionData(data.patientId).then((readmission: any) => {
          setReadmissionRiskData(readmission)
        })
      }
      setCarePlanStatus(data.carePlanStatus)
      setEmergencyData(data.emergency)
      if (!sfPatientId) {
        setSfPatientId(data.patientId)
      }
      setPodContextData(data.podName)
      setPatientDetail(data)
    }
  }, [data, error, sfPatientId])

  const getReadmissionData = async (patientId: string) => {
    try {
      if (!data || !data.recentAdmissionDate) return ''

      if (
        Math.abs(
          differenceInCalendarDays(
            toZonedTime(data.recentAdmissionDate, 'utc'),
            toZonedTime(new Date().toISOString().split('T')[0], 'utc')
          )
        ) > 30
      )
        return ''

      const res = await fetch(`/api/readmission-risk?patientId=${patientId}`)
      const response = await res.json()

      return response || ''
    } catch (e: unknown) {
      if (e instanceof TypeError) return Promise.reject(e.message)
      else return Promise.reject('Unknown Error')
    }
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      setLastUpdated((prev) => new Date(prev))
    }, 60000)

    return () => clearInterval(intervalId)
  }, [])

  useEffect(() => {
    const view = query.get('view')
    if (view) {
      setCurrentTab(view)
    }
  }, [query])

  if (isLoading) {
    return (
      <div className="h-[132px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  const createUrl = (params: { [key: string]: string }) => {
    //get current url and params
    const currentUrl = new URL(window.location.href)
    const currentParams = currentUrl.searchParams
    //add new params
    for (const key in params) {
      currentParams.set(key, params[key])
    }
    //return new url

    return currentUrl.toString()
  }
  const handleRefreshData = () => {
    const view = currentView || 'dashboard'
    const newUrl = createUrl({ view })
    window.location.replace(newUrl)
  }
  const formatTimeAgo = (date: Date): string => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000)
    const days = Math.floor(diffInMinutes / 1440)
    const hours = Math.floor((diffInMinutes % 1440) / 60)
    const minutes = diffInMinutes % 60
    if (diffInMinutes < 1) {
      return 'less than a minute ago'
    } else if (days > 0) {
      return `${days} day${days !== 1 ? 's' : ''} ago`
    } else if (hours > 0) {
      if (minutes > 0) {
        return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${
          minutes !== 1 ? 's' : ''
        } ago`
      } else {
        return `${hours} hour${hours !== 1 ? 's' : ''} ago`
      }
    } else {
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`
    }
  }

  const renderComorbidityChips = (comorbidities: string[]) => {
    const relevantComorbidities = (comorbidities || []).filter(
      (condition) =>
        ['CHF', 'COPD', 'Diabetes'].includes(condition) &&
        condition !== 'Unknown'
    )
    const displayValues =
      relevantComorbidities.length > 0 ? relevantComorbidities : ['Unknown']
    return displayValues.map((comorbidity, index) => (
      <Chip
        key={index}
        variant={comorbidity === 'Unknown' ? 'neutral' : 'surfaceWarning'}
      >
        {comorbidity}
      </Chip>
    ))
  }
  if (!data) return null
  return (
    <div className="bg-white pt-4 px-6 w-full z-10 shadow-md">
      <div className="px-4 w-full flex flex-col mx-auto text-[13px] font-serif">
        <div className="w-full flex mx-auto border-b border-light-slate pb-2 justify-between ">
          <Card className="border-none shadow-none">
            <CardContent className="flex gap-[10px] p-0 ">
              <Avatar
                className="text-[12px] font-semibold font-sans"
                color="#D9F6ED"
                fgColor="#003220"
                name={data.patientName}
                size="32"
                round
                textSizeRatio={2.67}
              />
              <div className="flex flex-col gap-2">
                <span className="font-semibold text-dark-green">
                  {data.patientName}
                </span>
                <span className="text-dark-green font-normal">
                  {format(new Date(data.dateOfBirth), 'MM/dd/yy')}{' '}
                  {`(${differenceInYears(
                    new Date(data.dateOfBirth),
                    new Date()
                  )}y)`}
                </span>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <span className="font-semibold text-neutral-secondary">
                Current Program
              </span>
              <Chip variant="neutral">{data.currentProgram}</Chip>
            </CardContent>
          </Card>

          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-neutral-secondary">
                  Primary comorbidity
                </span>
                {/* <div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="self-center max-w-max min-w-max rounded-lg p-0 min-h-max">
                        <FontAwesomeIcon
                          icon={faInfoCircle}
                          className="w-3 h-3 text-warm-grey cursor-pointer hover:text-dark-green"
                        />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      side="right"
                      sideOffset={1}
                      align="start"
                      alignOffset={-5}
                      className="rounded-sm p-4 w-64"
                    >
                      <p className="w-52 mb-4 text-neutral-dark text-base font-medium">
                        Based on recent data, the patient may have the following
                        conditions.
                      </p>
                      <Button variant="outline" onClick={() => ''}>
                        Review updates
                      </Button>
                    </PopoverContent>
                  </Popover>
                </div> */}
              </div>
              <div className="flex gap-1">
                {renderComorbidityChips(data.comorbidities)}
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <span className="font-semibold text-neutral-secondary">
                Customer
              </span>
              <span className="font-normal text-dark-green">
                {data.customer}
              </span>
            </CardContent>
          </Card>
          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <span className="font-semibold text-neutral-secondary">
                Phone number
              </span>
              <span className="text-dark-green">{data.phoneNumber}</span>
            </CardContent>
          </Card>

          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <span className="font-semibold text-neutral-secondary">
                Local 911
              </span>
              <span className="text-dark-green">
                {emergencyData?.emergencyPhone ?? '-'}
              </span>
            </CardContent>
          </Card>
          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <span className="font-semibold text-neutral-secondary">
                Cadence type
              </span>
              <span className="text-dark-green">
                {data?.cadenceType ?? '-'}
              </span>
            </CardContent>
          </Card>

          <Drawer direction="right">
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={'outline'}
                  leftIcon={faEllipsis}
                  className="self-center rounded-[8px] p-[7px]  w-[32px] max-w-[32px] min-h-max"
                ></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-white min-w-[130px] shadow-md rounded-[4px] z-[99]"
              >
                <DrawerTrigger className="min-w-full">
                  <DropdownMenuItem
                    // onClick={referralToolRef?.current?.refresh}
                    className="text-[13px] font-normal max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center cursor-pointer"
                  >
                    Open Provider Tool
                  </DropdownMenuItem>
                </DrawerTrigger>
                <DropdownMenuItem className="p-0">
                  <a
                    href={sfUrl.patient(data?.patientId ?? '-')}
                    target="_blank"
                    className="max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center text-[13px] font-normal"
                  >
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="w-[10px] h-[10px] text-warm-grey"
                    />
                    Open in Salesforce
                  </a>
                </DropdownMenuItem>
                {externalPatientId && externalPatientId.gorillaHealthId && (
                  <DropdownMenuItem className="p-0">
                    <a
                      href={`https://www.healthgorilla.com/clinicalnetwork#patient/chart&id=${externalPatientId.gorillaHealthId}`}
                      target="_blank"
                      className="max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center text-[13px] font-normal"
                    >
                      <FontAwesomeIcon
                        icon={faArrowUpRightFromSquare}
                        className="w-[10px] h-[10px] text-warm-grey"
                      />
                      Open in Health Gorilla
                    </a>
                  </DropdownMenuItem>
                )}
                {data?.athenaId && (
                  <DropdownMenuItem className="p-0">
                    <a
                      href={sfUrl.buildAthenaDeeplink(
                        data?.athenaId,
                        data?.athenaDepartment
                      )}
                      target="_blank"
                      className="max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center text-[13px] font-normal"
                    >
                      <FontAwesomeIcon
                        icon={faArrowUpRightFromSquare}
                        className="w-[10px] h-[10px] text-warm-grey"
                      />
                      Open in Athena
                    </a>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="p-0">
                  <a
                    href={`https://mghwebappdssdev01.azurewebsites.net/?salesforce_id=${
                      data?.patientId ?? '-'
                    }`}
                    target="_blank"
                    className="max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center text-[13px] font-normal"
                  >
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="w-[10px] h-[10px] text-warm-grey"
                    />
                    Open Risk Analysis
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setCopilotOpen(true)}
                  className="text-[13px] font-normal max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center cursor-pointer"
                >
                  Open Copilot
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <ProviderTool />
          </Drawer>
          {/* Drawer for Copilot */}
          <Drawer
            open={isCopilotOpen}
            onOpenChange={setCopilotOpen}
            direction="right"
          >
            <CopilotTool />
          </Drawer>
        </div>
        <div className="w-full flex mx-auto justify-between pt-1">
          {/* <Tabs
            // defaultValue={query.get('view') || 'dashboard'}
            value={currentTab}
            className="p-0 m-0 flex-1"
          >
            <ResponsiveTablist
              tabs={[
                'dashboard',
                'care-plan',
                ...((encounterId && query.get('fromathena')) ||
                query.get('sfvisit')
                  ? ['visit-guide']
                  : []),
                'labs-vitals',
                'care-goals',
              ]}
              onSelectedTab={(tab) => {
                setCurrentTab(tab)
                push(createUrl({ view: tab }))
              }}
              className="border-b-0 border-0"
            >
              {(tab) => {
                if (tab == 'care-plan') {
                  return (
                    <>
                      {capitalize(tab.replaceAll('-', ' '))}
                      {data?.carePlanStatus ? (
                        <Chip
                          variant={
                            data?.carePlanStatus === 'Approved'
                              ? 'success'
                              : data?.carePlanStatus === 'Update Required'
                              ? 'surfaceWarning'
                              : data?.carePlanStatus === 'Pending Review CPM' ||
                                data?.carePlanStatus ===
                                  'Pending Review Physician'
                              ? 'info'
                              : data?.carePlanStatus === 'No/New Plan'
                              ? 'default'
                              : 'neutral'
                          }
                          className="whitespace-nowrap ml-1"
                        >
                          {data?.carePlanStatus}
                        </Chip>
                      ) : null}
                    </>
                  )
                }

                if (tab === 'visit-guide') {
                  return (
                    <>
                      Visit Navigator
                      {visitNavigatorCompleted === false ? (
                        <Chip variant="info" className="ml-2">
                          In-progress
                        </Chip>
                      ) : visitNavigatorCompleted === true ? (
                        <Chip variant="success" className="ml-2">
                          Completed
                        </Chip>
                      ) : null}
                    </>
                  )
                }
                if (tab === 'labs-vitals') {
                  return <>Results and Vitals</>
                }
                if (tab === 'care-goals') {
                  return (
                    <span className="flex gap-2 items-center">
                      Care goals
                      {careGoalCount > 0 && (
                        <Chip variant="neutral" className="max-w-max">
                          {careGoalCount}
                        </Chip>
                      )}
                    </span>
                  )
                }
                return capitalize(tab.replaceAll('-', ' '))
              }}
            </ResponsiveTablist>
          </Tabs> */}
          <div className="flex gap-3 items-center">
            <div className="border-r flex gap-3 pr-3 last:border-r-0 border-border-secondary">
              <span className="font-semibold text-neutral-secondary">
                Risk score
              </span>
              <Chip variant="neutral">
                {data.riskScore ? data.riskScore : 'N/A'}
              </Chip>
            </div>
            <div className="border-r flex gap-3 last:pr-0 last:border-r-0 border-border-secondary">
              <span className="font-semibold text-neutral-secondary">
                Readmission risk
              </span>
              <span className="text-dark-green">
                <Chip
                  variant={
                    readmissionData?.riskStrat?.includes('High')
                      ? 'danger'
                      : readmissionData?.riskStrat?.includes('Moderate') ||
                        readmissionData?.riskStrat?.includes('Medium')
                      ? 'warning'
                      : readmissionData?.riskStrat?.includes('Low')
                      ? 'default'
                      : 'normal'
                  }
                  icon={
                    readmissionData?.riskStrat?.includes('High')
                      ? faCircleExclamation
                      : undefined
                  }
                >
                  {readmissionData?.riskStrat ?? 'N/A'}
                </Chip>
              </span>
            </div>
          </div>
          <div className="flex items-center py-3">
            <div className="text-neutral-secondary text-[11px] font-regular mr-2">
              Last updated : {formatTimeAgo(lastUpdated)}
            </div>
            <button
              className="flex items-center text-dark-green text-[14px] font-regular gap-[4px]  mt-[-1px] p-0"
              onClick={handleRefreshData}
            >
              <FontAwesomeIcon
                icon={faArrowsRotate}
                className="w-[12px] h-[12px] text-dark-green"
              />
              <span className="text-[13px] hover:underline"> Refresh data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PatientDetail
