'use client'
// @monogram/ui import removed
import { useSelector } from 'react-redux'
import dynamic from 'next/dynamic'
import { RootState } from '@/redux/store'
import { format, parse } from 'date-fns'
import { usePatientDetail } from '@/hooks/usePatientDetail'
import { FC, HTMLAttributes, useEffect, useMemo, useState } from 'react'
import { cn } from '@/libs/utils'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faExclamationCircle } from '@fortawesome/pro-regular-svg-icons'

const CignaTaskConfirmation = dynamic(
  () => import('./_components/cigna-task-confirmation'),
  { ssr: false }
)
interface CignaConfirmationPageProps extends HTMLAttributes<HTMLDivElement> {
  onVisibilityChange?: (visible: boolean) => void
}

const CignaConfirmation: FC<CignaConfirmationPageProps> = (props) => {
  const patientData = useSelector((state: RootState) => state.patient.data)
  const { refreshPatient, isFetching } = usePatientDetail()
  const [isLoading, setIsLoading] = useState(false)

  const onReloadPatient = () => {
    setIsLoading(true)
    refreshPatient()
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }

  const shouldShowTheBanner = useMemo(() => {
    if (patientData?.clientId != 9) return false
    if (
      ![
        'Interest in changing/unsure',
        'Did not review with Patient',
        'Interest in Changing',
        'Unsure',
        '',
      ].includes(patientData.cignaPatientResponse || '')
    )
      return false
    if (!patientData.marketOverlap) return false
    if (Number(patientData.cignaTaskCount || 0) >= 3) return false
    return true
  }, [patientData])

  useEffect(() => {
    if (props.onVisibilityChange) {
      props.onVisibilityChange(shouldShowTheBanner)
    }
  }, [shouldShowTheBanner])

  if (!shouldShowTheBanner) {
    return null
  }

  return (
    <>
      <Accordion
        type="single"
        collapsible
        className={props.className}
        defaultValue="1"
      >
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
                Attention required!
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 space-y-6 bg-white">
            <div className="flex flex-col gap-2 text-md">
              <span className="text-neutral-dark">
                This patient has Cigna HealthSpring Medicare Advantage
                insurance. Monogram will no longer be in-network with Cigna
                HealthSpring as of 1/1/26. Please discuss with patient today.
              </span>
              <span className="flex gap-4">
                {isFetching || isLoading ? (
                  <Spinner className="w-4 h-4 fill-neutral-dark" />
                ) : (
                  <HintComponent
                    title={`Last task completed date: ${
                      !patientData?.lastTaskCompletedDate
                        ? '-'
                        : format(
                            parse(
                              patientData?.lastTaskCompletedDate,
                              'yyyy-MM-dd',
                              new Date()
                            ),
                            'MMM dd, yyyy'
                          )
                    }`}
                  />
                )}
              </span>
              <span className="flex gap-4 mt-2">
                <CignaTaskConfirmation onSuccess={onReloadPatient} />
              </span>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  )
}

export default CignaConfirmation

