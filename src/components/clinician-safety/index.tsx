import useFetch from '@/hooks/useFetch'
import { cn } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { ClinicianSafety } from '@/types/data'
// import {
//   faArrowUpRightFromSquare,
//   faExclamationCircle,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { FC, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useUrls } from '@/hooks/useUrls'

interface SafetyFielProps {
  patientId?: string
  onVisibilityChange?: (visible: boolean) => void
}
const SafetyFieldSection: FC<SafetyFielProps> = ({
  patientId,
  onVisibilityChange,
}) => {
  const { sfUrl } = useUrls()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { isLoading, data, error, refresh } = useFetch<ClinicianSafety[]>(
    `/api/clinician-safety?patientId=${sfPatientId}&recordType=level`,
    'json',
    false
  )

  const {
    isLoading: isLoadingNote,
    data: dataNote,
    refresh: getNote,
  } = useFetch<ClinicianSafety[]>(
    `/api/clinician-safety?patientId=${sfPatientId}&recordType=note`,
    'json',
    false
  )

  useEffect(() => {
    if (sfPatientId && drawerOpen && !dataNote) {
      getNote()
    }
  }, [drawerOpen, sfPatientId, dataNote])

  useEffect(() => {
    if (sfPatientId) refresh()
  }, [sfPatientId])

  const activeSafetyLevel = data?.filter((d) => d.status == 'Active') || []

  useEffect(() => {
    if (data && activeSafetyLevel?.length) {
      onVisibilityChange?.(true)
    } else {
      onVisibilityChange?.(false)
    }
  }, [data, activeSafetyLevel])

  const safetyCard = (
    data: ClinicianSafety,
    type: 'level' | 'note' = 'level'
  ) => {
    return (
      <div
        key={data.id}
        className="rounded-sm border-surface-border border p-4 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          {type == 'level' &&
            (data?.safetyLevel ? (
              <Chip variant="danger" className="text-neutral-dark">
                {data.safetyLevel}
              </Chip>
            ) : (
              <span className="text-meduim-warm-grey">
                No Safety Level is set
              </span>
            ))}
          {type == 'note' && (
            <span className="text-base text-neutral-dark">
              {data?.note || 'No note available'}
            </span>
          )}
        </div>
        <div className="border-t border-border-secondary h-[1px]" />
        <div className="flex gap-6 items-start">
          {type === 'level' ? (
            data.indicators ? (
              <div className="flex flex-col gap-1 min-w-[130px]">
                <span className="text-sm text-neutral-secondary">
                  Indicators
                </span>
                {data.indicators?.split(';').map((indicator, index) => (
                  <Chip key={index} variant="info">
                    {indicator}
                  </Chip>
                ))}
              </div>
            ) : null
          ) : data.concern ? (
            <div className="flex flex-col gap-1 min-w-[130px]">
              <span className="text-sm text-neutral-secondary">Status</span>
              <Chip
                variant={
                  ['Improved', 'Resolved'].includes(data.concern)
                    ? 'success'
                    : data.concern == 'Worsened'
                    ? 'danger'
                    : 'info'
                }
                className={
                  data.concern == 'Worsened' ? 'text-neutral-dark' : ''
                }
              >
                {data.concern}
              </Chip>
            </div>
          ) : null}
          <div className="flex flex-col gap-1 min-w-[130px]">
            <span className="text-sm text-neutral-secondary">Create date</span>
            <span className="text-base text-neutral-dark">
              {data?.createdDate
                ? new Date(data?.createdDate).toLocaleDateString()
                : 'N/A'}
            </span>
          </div>
          <div className="flex flex-col gap-1 min-w-[130px]">
            <span className="text-sm text-neutral-secondary">Created by</span>
            <span className="text-base text-neutral-dark">
              {data.createdBy || 'N/A'}
            </span>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="w-full min-h-[73px] animate-pulse bg-light-warm-grey dark:bg-gray-700 rounded-sm"></div>
    )
  }

  const safetyLevelContent = () => {
    return (
      <Drawer direction="right" open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerTrigger asChild>
          <Button
            variant={'link'}
            className="hover:!bg-transparent text-md dark:hover:!bg-transparent font-normal h-[20.8px]"
          >
            View more
          </Button>
        </DrawerTrigger>
        <DrawerContent className="max-h-full overflow-hidden">
          <DrawerHeader>
            <DrawerTitle>Patient Clinician Safety</DrawerTitle>
          </DrawerHeader>
          <div className="p-4 overflow-y-auto">
            {data && safetyCard(data[0])}
            <div className="h-[1px] border-t border-border-secondary my-6" />
            <div className="flex flex-col gap-4">
              <h4 className="text-heading-md font-semibold text-neutral-dark">
                Previous notes
              </h4>
              {isLoadingNote && (
                <div className="w-full h-[73px] animate-pulse bg-light-warm-grey dark:bg-gray-700 rounded-sm"></div>
              )}
              {dataNote &&
                !isLoadingNote &&
                dataNote.map((item) => safetyCard(item, 'note'))}
              {dataNote && dataNote.length === 0 && (
                <div className="flex items-center justify-center h-[73px] rounded-sm text-neutral-dark">
                  No safety information available
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-5">
              <a
                href={sfUrl.clinicianSafetyNote(sfPatientId!)}
                target="_blank"
                className="button button--secondary"
              >
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="w-3 h-3"
                />
                Open in salesforce
              </a>
              <Button variant="outline" onClick={() => setDrawerOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  if (data && activeSafetyLevel?.length) {
    return (
      <Accordion type="single" collapsible defaultValue="1">
        <AccordionItem value="1">
          <AccordionTrigger variant="compact">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faExclamationCircle}
                className={cn([
                  'w-3 h-3 p-1.5 rounded-md',
                  'bg-critical',
                  'text-white',
                ])}
              />

              <span className="text-neutral-dark font-bold">
                Clinician Safety level
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 space-y-6 bg-white">
            <div className="flex flex-col gap-2 text-md">
              {activeSafetyLevel?.[0]?.safetyLevel ? (
                <span className="text-neutral-dark">
                  Clinician {activeSafetyLevel?.[0]?.safetyLevel}
                </span>
              ) : (
                <span className="text-neutral-dark">
                  Clinician Safety Level -{' '}
                  <span className="text-meduim-warm-grey">
                    No Safety Level is set
                  </span>
                </span>
              )}
              {safetyLevelContent()}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    )
  }

  return null
}

export default SafetyFieldSection

