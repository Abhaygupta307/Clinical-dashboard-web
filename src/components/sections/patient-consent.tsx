'use client'
import { cn } from '@/libs/utils'
import { RootState } from '@/redux/store'
// import {
//   faArrowUpRightFromSquare,
//   faExclamationCircle,
// } from '@fortawesome/pro-regular-svg-icons'
import { Button } from '@/components/ui/button'
import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useUrls } from '@/hooks/useUrls'

const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
function PatientConsent(props: {
  onVisibilityChange?: (visible: boolean) => void
}) {
  const { sfUrl } = useUrls()
  const patientId = useSelector((state: RootState) => state.patient.id)
  const consent = useSelector((state: RootState) => state.patient.consent)

  useEffect(() => {
    if (!patientId || !consent || consent === 'Valid') {
      props.onVisibilityChange?.(false)
    } else {
      props.onVisibilityChange?.(true)
    }
  }, [patientId, consent])

  if (!patientId || !consent || consent === 'Valid') {
    return null
  }

  return (
    <Accordion type="single" collapsible defaultValue="1">
      <AccordionItem value="1">
        <AccordionTrigger variant="compact">
          <div className="flex items-center gap-2">
            {/* <FontAwesomeIcon
              icon={faExclamationCircle}
              className={cn([
                'w-3 h-3 p-1.5 rounded-md',
                'bg-fill-warning',
                'text-warning',
              ])}
            /> */}

            <span className="text-neutral-dark font-bold">
              Consent is expired
            </span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="p-4 space-y-6 bg-white">
          <div className="flex flex-col pl-1 text-neutral-dark items-start text-md gap-2">
            Consent is expired. Signed paper consent document is not uploaded.
            {/* <ButtonLink
              variant="link"
              href={sfUrl.consentBanner(patientId)}
              target="_blank"
              className="text-md h-auto"
            >
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-3 h-3"
              />
              Review in Salesforce
            </ButtonLink> */}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

export default PatientConsent

