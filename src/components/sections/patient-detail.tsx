'use client'
import { differenceInYears } from 'date-fns/fp'
import { useEffect, useMemo, useRef, useState } from 'react'

// import { faArrowsRotate } from '@fortawesome/pro-light-svg-icons'
// import {
//   faArrowUpRightFromSquare,
//   faEllipsis,
// } from '@fortawesome/pro-regular-svg-icons'
import Chip from '../ui/chip'
import { useCareGoals } from '@/hooks/useCareGoals'
import { usePatientDetail } from '@/hooks/usePatientDetail'
import { useUrls } from '@/hooks/useUrls'
import { formatTimeAgo } from '@/libs/date-utils'
import { formatPhoneNumber } from '@/libs/utils'
import { RootState } from '@/redux/store'
// import { faCircleExclamation } from '@fortawesome/pro-solid-svg-icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import Avatar from 'react-avatar'
import { useSelector } from 'react-redux'
import PhoneCallComponent from '../ui/phone-call'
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
    import('@/components/ui/dropdown-menu').then((module) => ({
      default: module.DropdownMenuItem,
    })),
  { ssr: false }
)
const DropdownMenu = dynamic(
  () => import('@/components/ui/dropdown-menu').then((module) => module.DropdownMenu),
  { ssr: false }
)
const DropdownMenuTrigger = dynamic(
  () =>
    import('@/components/ui/dropdown-menu').then((module) => ({
      default: module.DropdownMenuTrigger,
    })),
  { ssr: false }
)
const DropdownMenuContent = dynamic(
  () =>
    import('@/components/ui/dropdown-menu').then((module) => ({
      default: module.DropdownMenuContent,
    })),
  { ssr: false }
)
const Drawer = dynamic(
  () => import('@/components/ui/drawer').then((module) => module.Drawer),
  { ssr: false }
)
const DrawerTrigger = dynamic(
  () =>
    import('@/components/ui/drawer').then((module) => ({
      default: module.DrawerTrigger,
    })),
  { ssr: false }
)

const COMORBIDITIES_MAP: Record<string, string> = {
  'Congestive Heart Failure': 'CHF',
  'Chronic Obstructive Pulmonary Disease': 'COPD',
  'Chronic Obstructive Lung Disease': 'COPD',
  'Chronic Kidney Disease': 'CKD',
  Diabetes: 'Diabetes',
}
function PatientDetail() {
  const { sfUrl } = useUrls()
  const { data, isLoading } = usePatientDetail()
  const emergency = useSelector((state: RootState) => state.patient.emergency)
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const externalId = useSelector((state: RootState) => state.patient.externalId)

  const comorbidities = useSelector(
    (state: RootState) => state.patient.data?.comorbidities
  )
  const readmissionRisk = useSelector(
    (state: RootState) => state.patient.readmissionRisk
  )
  const { getCareGoals } = useCareGoals()
  const [isCopilotOpen, setCopilotOpen] = useState(false)
  const lastUpdatedDate = useRef<HTMLSpanElement>(null)
  const currentTime = new Date()

  const renderComorbidityChips = useMemo(() => {
    if (!comorbidities || comorbidities.length === 0) {
      return <Chip variant="neutral">Unknown</Chip>
    }
    const relevantComorbidities = new Set(
      (comorbidities || []).map(
        (e) => COMORBIDITIES_MAP[e?.split('-')[0]] || 'Unknown'
      )
    )

    if (
      relevantComorbidities.size > 1 &&
      relevantComorbidities.has('Unknown')
    ) {
      relevantComorbidities.delete('Unknown')
    }

    const displayValues =
      relevantComorbidities.size > 0
        ? Array.from(relevantComorbidities)
        : ['Unknown']
    return displayValues?.map((comorbidity, index) => (
      <Chip
        key={index}
        variant={comorbidity === 'Unknown' ? 'neutral' : 'surfaceWarning'}
      >
        {comorbidity}
      </Chip>
    ))
  }, [comorbidities])

  useEffect(() => {
    if (data) {
      if (data && data.patientId) {
        const intervalId = setInterval(() => {
          if (window.clarity) {
            window.clarity?.('set', 'patient-id', data.patientId)
            clearInterval(intervalId)
          }
        }, 5000)
      }
    }
  }, [data])

  useEffect(() => {
    const intervalId = setInterval(
      () => {
        if (lastUpdatedDate.current) {
          lastUpdatedDate.current.innerHTML = formatTimeAgo(currentTime)
        }
      },
      1000 * 60 * 5
    )

    return () => clearInterval(intervalId)
  }, [])

  useEffect(() => {
    if (sfPatientId) {
      getCareGoals()
    }
  }, [sfPatientId])

  if (isLoading) {
    return (
      <div className="h-[125px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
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
    window.location.reload()
  }

  if (!data) return null
  return (
    <div className="bg-white pt-4 px-6 w-full z-[102] shadow-md">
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
              <div className="flex flex-wrap gap-2">
                {data.currentProgram && (
                  <Chip variant="neutral">{data.currentProgram}</Chip>
                )}
                {data.palliativePathway && (
                  <Chip variant="neutral">{data.palliativePathway}</Chip>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-neutral-secondary">
                  Primary comorbidity
                </span>
              </div>
              <div className="flex gap-1">{renderComorbidityChips}</div>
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
              <PhoneCallComponent
                phoneNumber={data.phoneNumber}
                variant="button"
                className="text-dark-green justify-start"
                showIcon={false}
                textClassName="text-dark-green hover:underline"
              />
            </CardContent>
          </Card>

          <Card className="border-none shadow-none">
            <CardContent className="p-0 flex flex-col gap-2">
              <span className="font-semibold text-neutral-secondary">
                Local 911
              </span>
              <span className="text-dark-green">
                {emergency?.emergencyPhone
                  ? formatPhoneNumber(
                      emergency.emergencyPhone.replace(/\D/g, '')
                    )
                  : '-'}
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
                  // leftIcon={faEllipsis}
                  className="self-center rounded-[8px] p-[7px]  w-[32px] max-w-[32px] min-h-max"
                ></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-white min-w-[130px] shadow-md rounded-[4px] z-[102]"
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
                    {/* <FontAwesomeIcon
                      // icon={faArrowUpRightFromSquare}
                      className="w-[10px] h-[10px] text-warm-grey"
                    /> */}
                    Open in Salesforce
                  </a>
                </DropdownMenuItem>
                {externalId && externalId.gorillaHealthId && (
                  <DropdownMenuItem className="p-0">
                    <a
                      href={`https://www.healthgorilla.com/clinicalnetwork#patient/chart&id=${externalId.gorillaHealthId}`}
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
                    {/* <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="w-[10px] h-[10px] text-warm-grey"
                    /> */}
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
                    readmissionRisk?.riskStrat?.includes('High')
                      ? 'danger'
                      : readmissionRisk?.riskStrat?.includes('Moderate') ||
                        readmissionRisk?.riskStrat?.includes('Medium')
                      ? 'warning'
                      : readmissionRisk?.riskStrat?.includes('Low')
                      ? 'default'
                      : 'normal'
                  }
                  icon={
                    readmissionRisk?.riskStrat?.includes('High')
                      ? faCircleExclamation
                      : undefined
                  }
                >
                  {readmissionRisk?.riskStrat ?? 'N/A'}
                </Chip>
              </span>
            </div>
          </div>
          <div className="flex items-center py-3">
            <div className="text-neutral-secondary text-[11px] font-regular mr-2">
              Last updated : <span ref={lastUpdatedDate} />
            </div>
            <Button
              variant="link"
              onClick={handleRefreshData}
              className="h-auto"
            >
              {/* <FontAwesomeIcon icon={faArrowsRotate} className="w-3 h-3" /> */}
              Refresh data
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PatientDetail

