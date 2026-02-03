'use client'
import { useContext, useEffect } from 'react'
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import dynamic from 'next/dynamic'
import { sfUrl } from '@/libs/utils'
import { CardBanner } from '@monogram/ui'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
function PatientConsent() {
  const { sfPatientId } = useContext(PatientContext)
  const { data, isLoading, refresh } = useFetch<string>(
    `/api/patient-consent?patientId=${sfPatientId}`,
    'text',
    false
  )

  useEffect(() => {
    if (sfPatientId) refresh()
  }, [sfPatientId])

  if (isLoading) {
    return (
      <div className="min-h-[73px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }
  if (data === null || data === '' || data === 'Valid') return null

  return (
    <CardBanner
      variant="goldenWarning"
      style="simple"
      containerClassName="bg-white justify-start items-start shadow-md w-full shadow-dark-gray gap-1 p-3 min-h-[72px] rounded-sm"
      iconStyle="contained"
      description="Consent is expired. Signed paper consent document is not uploaded."
      content={
        <div className="flex flex-col pl-1 text-neutral-dark items-start text-md gap-2">
          Consent is expired. Signed paper consent document is not uploaded.
          <a
            href={sfUrl.consentBanner(sfPatientId)}
            target="_blank"
            className="text-dark-green flex items-center gap-1 text-md hover:underline"
          >
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="w-[11px] h-[12px] "
            />
            Review in Salesforce
          </a>
        </div>
      }
    />
  )
}

export default PatientConsent
