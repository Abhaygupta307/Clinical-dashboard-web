'use client'
import useFetch from '@/hooks/useFetch'
import { useUrls } from '@/hooks/useUrls'
import { cn } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { useSiteState } from '@/providers/site-provider'
import { RootState } from '@/redux/store'
// import {
//   faArrowUpRightFromSquare,
//   faCircleCheck,
//   faCircleExclamation,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import React, { useMemo } from 'react'
import { useSelector } from 'react-redux'
import VisitGuideTable from '../visit-guide-table'
import VisitGuideTableOld from '../visit-guide-table/old'
const VisitGuidePage = () => {
  const { sfUrl } = useUrls()
  const { featureFlags } = useSiteState()
  const [isInit, setIsInit] = React.useState(true)
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { setVisitNavigatorCompleted } = React.useContext(PatientContext)
  const { data, error, refresh, isLoading } = useFetch<any>(
    `/api/assessment-question`,
    'text'
  ) //todo : replace with actual endpoint to get assessment question set id

  const renderView = useMemo(() => {
    if (!sfPatientId || isLoading) {
      return (
        <>
          <div className="h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-[574px] rounded-sm"></div>
          <div className="h-[260px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-[574px] rounded-sm"></div>
        </>
      )
    }

    if (isInit) {
      return (
        <>
          <Card className="bg-white p-6 w-full border-0 shadow-none text-dark-green">
            <CardContent className="flex flex-col gap-3 p-0">
              <h3>Follow up visit - Assessment ready.</h3>
              <p>
                This patient has a follow up visit happening today. The
                assessment is ready to begin.
              </p>
              {error ? (
                <Button
                  onClick={() => {
                    refresh()
                  }}
                  variant={'secondary'}
                  className="self-start rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max"
                >
                  Reload assessment
                </Button>
              ) : (
                <a
                  onClick={() => {
                    setIsInit(false)
                    setVisitNavigatorCompleted(true)
                  }}
                  className="button button--secondary self-start"
                  href={sfUrl.assessmentUrl(sfPatientId, data)}
                  target="_blank"
                >
                  <FontAwesomeIcon
                    icon={faArrowUpRightFromSquare}
                    className="w-[10px] h-[10px]"
                  />
                  Start Assessment
                </a>
              )}
            </CardContent>
          </Card>
          <Card className="bg-white p-6 w-full border-none shadow-none text-dark-green">
            <CardContent className="flex flex-col gap-3 p-0">
              <div className="p-2 flex bg-light-mint rounded-[8px] items-center text-dark-green leading-5	">
                <span className="flex mr-2 mb-[0px]">
                  {' '}
                  <FontAwesomeIcon
                    icon={faCircleCheck}
                    className="w-[14px] h-[14px] cursor-pointer text-dark-green"
                  />
                </span>
                Import data to Athena
              </div>
              <p>
                Select and import the completed Salesforce assessments that you
                want to Import to Athena HPI.
              </p>
              <div className="text-md mb-4 h-5">
                <span className="bg-site-neutral px-2 py-1 rounded-sm mr-1">
                  No new assessments
                </span>
                to import.
              </div>
              {featureFlags?.ENABLE_IMPORT_HPI ? (
                <VisitGuideTable buttonText="View all assessments" />
              ) : (
                <VisitGuideTableOld buttonText="View all assessments" />
              )}
            </CardContent>
          </Card>{' '}
        </>
      )
    } else {
      return (
        <>
          <Card className="bg-white p-6 w-full border-0 shadow-none text-dark-green">
            <CardContent className="flex flex-col gap-3 p-0">
              <span className="p-2 flex gap-2 items-center text-warning bg-surface-warning rounded-[8px]">
                <span className="mb-[-1px]">
                  <FontAwesomeIcon
                    icon={faCircleExclamation}
                    className="text-warning w-[14px] h-[14px]"
                  />
                </span>
                Import data to Athena
              </span>
              <p>
                Select the completed Salesforce assessments that you want to
                Import to Athena HPI.
              </p>

              {featureFlags?.ENABLE_IMPORT_HPI ? (
                <VisitGuideTable buttonText="Import assessments" />
              ) : (
                <VisitGuideTableOld buttonText="Import assessments" />
              )}
            </CardContent>
          </Card>

          <Card className="bg-white p-6 w-full border-0 shadow-none text-dark-green">
            <CardContent className="flex flex-col gap-3 p-0">
              <span className="p-2 flex gap-2 items-center text-warning bg-surface-warning rounded-[8px]">
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  className="text-warning w-[14px] h-[14px]"
                />
                Schedule your next visit
              </span>
              <p>
                You have not yet scheduled the next follow up visit with this
                patient. We recommend you to schedule the appointments promptly.
              </p>
              <a
                target="_blank"
                href={sfUrl.patient(sfPatientId)}
                className={cn([
                  'button button--secondary',
                  'rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max self-start',
                ])}
              >
                Schedule appointment
              </a>
            </CardContent>
          </Card>

          <Card className="bg-white p-6 w-full border-0 shadow-none text-dark-green">
            <CardContent className="flex flex-col gap-3 p-0">
              <span className="p-2 flex gap-2 items-center text-info-text bg-bg-info rounded-[8px]">
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  className="text-info-text w-[14px] h-[14px]"
                />
                Additional assessments.
              </span>
              <p>
                You can restart or complete additional assessments if needed.
              </p>

              <div className="flex gap-3 items-center">
                <a
                  target="_blank"
                  href={sfUrl.assessmentUrl(sfPatientId)}
                  className={cn([
                    'button button--outline',
                    'rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max self-start',
                  ])}
                >
                  <FontAwesomeIcon
                    icon={faArrowUpRightFromSquare}
                    className="w-[10px] h-[10px] text-warm-grey"
                  />
                  Additional assessments
                </a>
              </div>
            </CardContent>
          </Card>
        </>
      )
    }
  }, [
    isInit,
    sfPatientId,
    setVisitNavigatorCompleted,
    error,
    data,
    refresh,
    isLoading,
  ])

  return renderView
}

export default VisitGuidePage

