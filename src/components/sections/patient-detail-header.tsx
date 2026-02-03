'use client'
// import {
//   Button,
//   ButtonLink,
//   Card,
//   CardContent,
//   Chip,
//   Drawer,
//   DrawerTrigger,
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '@monogram/ui'


import CollapsibleHeader from '../collapsible-header'
import { usePatientDetail } from '@/hooks/usePatientDetail'
import { useUrls } from '@/hooks/useUrls'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { useCareGoals } from '@/hooks/useCareGoals'
import { useEffect, useRef, useState } from 'react'
import { formatTimeAgo } from '@/libs/date-utils'
import Avatar from 'react-avatar'
import { format } from 'date-fns'
import { differenceInYears } from 'date-fns/fp'
import { cn, formatPhoneNumber } from '@/libs/utils'
// import {
//   faArrowUpRightFromSquare,
//   faArrowsRotate,
//   faCircleExclamation,
//   faEllipsis,
//   faPhone,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import PhoneCallComponent from '../ui/phone-call'
import { ProviderTool } from '../provider-tool'
import { CopilotTool } from '../copilot-tool'
import { Drawer } from '../ui/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from '../ui/dropdown-menu'
import { DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu'
import { Button } from '../ui/button'
import { DrawerTrigger } from '../ui-v2/drawer'
import Chip from '../ui/chip'

const COMORBIDITIES_MAP: Record<string, string> = {
  'Congestive Heart Failure': 'CHF',
  'Chronic Obstructive Pulmonary Disease': 'COPD',
  'Chronic Obstructive Lung Disease': 'COPD',
  'Chronic Kidney Disease': 'CKD',
  Diabetes: 'Diabetes',
}

const CurrentTime = () => {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const intervalId = setInterval(
      () => {
        setCurrentTime(new Date())
      },
      1000 * 60 * 5
    )

    return () => clearInterval(intervalId)
  }, [])

  return formatTimeAgo(currentTime)
}

export default function PatientDetailHeader() {
  const { sfUrl } = useUrls()

  const { data, isLoading } = usePatientDetail()
  const { getCareGoals } = useCareGoals()

  const emergency = useSelector((state: RootState) => state.patient.emergency)
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const externalId = useSelector((state: RootState) => state.patient.externalId)

  const comorbidities = useSelector(
    (state: RootState) => state.patient.data?.comorbidities
  )
  const readmissionRisk = useSelector(
    (state: RootState) => state.patient.readmissionRisk
  )

  const [isCopilotOpen, setCopilotOpen] = useState(false)
  const lastUpdatedDate = useRef<HTMLSpanElement>(null)
  const currentTime = new Date()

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
    console.log('Setting up interval for last updated time')
    const intervalId = setInterval(
      () => {
        console.log({ currentTime })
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

  const handleRefreshData = () => {
    window.location.reload()
  }

  const renderComorbidityChips = () => {
    const relevantComorbidities = new Set(
      (comorbidities || []).map(
        (e) => COMORBIDITIES_MAP[e.split('-')[0]] || 'Unknown'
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
  }

  if (!data || isLoading) {
    return (
      <div
        className={cn(
          'h-[127px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full'
        )}
      ></div>
    )
  }

  return (
    <CollapsibleHeader>
      <CollapsibleHeader.Banner>
        <CollapsibleHeader.BannerContent className="gap-0 lg:gap-6 flex">
          <InfoBar
            fill
            leadingElement={
              <Avatar
                className="text-[12px] font-semibold font-sans mr-2.5"
                color="#D9F6ED"
                fgColor="#003220"
                name={data.patientName}
                size="32"
                round
                textSizeRatio={2.67}
              />
            }
            label={
              <span className="font-semibold text-neutral-primary">
                {data.patientName}
              </span>
            }
            value={
              <span className="text-neutral-primary font-normal">
                {format(new Date(data.dateOfBirth), 'MM/dd/yy')}{' '}
                {`(${differenceInYears(
                  new Date(data.dateOfBirth),
                  new Date()
                )}y)`}
              </span>
            }
          />

          <InfoBar
            fill
            label="Phone number"
            value={
              <PhoneCallComponent
                phoneNumber={data.phoneNumber}
                variant="button"
                className="text-neutral-primary justify-start"
                showIcon={false}
                textClassName="text-neutral-primary hover:underline"
              />
            }
          />

          <InfoBar
            fill
            label="Pathway"
            value={
              <div className="flex flex-wrap gap-2 whitespace-nowrap">
                {data.currentProgram && (
                  <Chip variant="info">{data.currentProgram}</Chip>
                )}
                {data.palliativePathway && (
                  <Chip variant="info">{data.palliativePathway}</Chip>
                )}
              </div>
            }
          />

          <InfoBar fill label="Cadence" value={data?.cadenceType || '-'} />

          <InfoBar
            fill
            label="Primary Languange"
            value={data?.primaryLanguage || '-'}
          />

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
                    <FontAwesomeIcon
                      // icon={faArrowUpRightFromSquare}
                      className="w-[10px] h-[10px] text-warm-grey"
                    />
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
                        // icon={faArrowUpRightFromSquare}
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
                      {/* <FontAwesomeIcon
                        // icon={faArrowUpRightFromSquare}
                        className="w-[10px] h-[10px] text-warm-grey"
                      /> */}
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
                      // icon={faArrowUpRightFromSquare}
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
        </CollapsibleHeader.BannerContent>
      </CollapsibleHeader.Banner>
      <CollapsibleHeader.Bar>
        <CollapsibleHeader.BarContent>
          <div className="flex divide-x">
            <InfoBar
              row
              label="Risk score"
              value={
                <Chip variant="neutral">
                  {data.riskScore ? data.riskScore : 'N/A'}
                </Chip>
              }
            />

            <InfoBar
              row
              label="CCM"
              value={
                <Chip variant={data?.isCCMMember ? 'info' : 'surfaceWarning'}>
                  {data?.isCCMMember ? 'Enrolled' : 'Not-enrolled'}
                </Chip>
              }
            />

            <InfoBar
              row
              label="Local 911"
              value={
                <Chip variant="default">
                  {emergency?.emergencyPhone
                    ? formatPhoneNumber(
                        emergency.emergencyPhone.replace(/\D/g, '')
                      )
                    : '-'}
                </Chip>
              }
            />
          </div>

          <div className="flex items-center ml-auto">
            <div className="text-neutral-secondary text-[11px] font-regular mr-2">
              Last updated : <CurrentTime />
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
        </CollapsibleHeader.BarContent>

        <CollapsibleHeader.BarContentAlt>
          <div className="items-center flex divide-x">
            <InfoBar
              row
              value={
                <span className="font-semibold text-neutral-primary">
                  {data.patientName}
                </span>
              }
              leadingElement={
                <Avatar
                  className="text-[12px] font-semibold font-sans mr-2.5"
                  color="#D9F6ED"
                  fgColor="#003220"
                  name={data.patientName}
                  size="32"
                  round
                  textSizeRatio={2.67}
                />
              }
            />

            <InfoBar
              row
              value={
                <span className="text-neutral-secondary font-medium">
                  {format(new Date(data.dateOfBirth), 'MM/dd/yy')}{' '}
                  {`(${differenceInYears(
                    new Date(data.dateOfBirth),
                    new Date()
                  )}y)`}
                </span>
              }
            />

            <InfoBar
              row
              label="Cadence"
              value={<Chip variant="default">{data?.cadenceType || '-'}</Chip>}
            />

            <InfoBar
              row
              label="Pathway"
              value={
                <div className="flex flex-wrap gap-2 whitespace-nowrap">
                  {data.currentProgram && (
                    <Chip variant="info">{data.currentProgram}</Chip>
                  )}
                  {data.palliativePathway && (
                    <Chip variant="info">{data.palliativePathway}</Chip>
                  )}
                </div>
              }
            />
          </div>

          <Button
            variant="link"
            onClick={handleRefreshData}
            className="ml-auto"
          >
            {/* <FontAwesomeIcon icon={faArrowsRotate} className="w-3 h-3" /> */}
            Refresh data
          </Button>
        </CollapsibleHeader.BarContentAlt>
      </CollapsibleHeader.Bar>
    </CollapsibleHeader>
  )
}

function InfoBar({
  leadingElement,
  label,
  value,
  row = false,
  fill = false,
}: {
  leadingElement?: React.ReactNode
  label?: React.ReactNode | string
  value: React.ReactNode | string
  row?: boolean
  fill?: boolean
}) {
  return (
    <div
      className={cn(
        'flex h-full',
        fill && 'flex-1',
        !row ? 'py-2 px-2' : 'px-4 first:pl-2 last:pr-2'
      )}
    >
      {leadingElement}
      <div
        className={cn(
          'flex w-full',
          !row ? 'flex-col gap-1' : 'flex-row gap-3 items-center'
        )}
      >
        {label && (
          <span
            className={cn('font-medium whitespace-nowrap text-neutral-primary')}
          >
            {label}
          </span>
        )}
        <span className="text-neutral-primary whitespace-nowrap">{value}</span>
      </div>
    </div>
  )
}

