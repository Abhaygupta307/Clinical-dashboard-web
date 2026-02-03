'use client'
import useFetch from '@/hooks/useFetch'
import { useUrls } from '@/hooks/useUrls'
import { RootState } from '@/redux/store'
import { ICarePlan } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faCircleInfo } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { differenceInDays } from 'date-fns'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'

function PatientConsent() {
  const { sfUrl } = useUrls()
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { data, isLoading, refresh } = useFetch<ICarePlan>(
    `/api/care-plan?patientId=${sfPatientId}`,
    'json',
    false
  )

  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  if (isLoading) {
    return (
      <div className="w-full max-w-[1440px] mx-auto rounded-sm">
        <div className="mt-6 h-[60px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
      </div>
    )
  }

  if (data === null || !data.enrollmentDate) return null

  if (
    !data.approvalDate &&
    Math.abs(differenceInDays(new Date(data.enrollmentDate), new Date())) < 60
  ) {
    return null
  }

  if (
    data.approvalDate != null &&
    Math.abs(differenceInDays(new Date(data.approvalDate), new Date())) <= 365
  ) {
    return null
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto">
      <div className="mt-6 h-[55px] gap-[10px] p-4 w-full bg-rose flex justify-center items-center patientconsent rounded-[4px]">
        <div className="text-dark-green patient font-bold text-[14px]">
          <FontAwesomeIcon
            icon={faCircleInfo}
            className="w-4 h-4 mr-[10px] align-sub"
          />
          Overdue Care Plan Approval
        </div>
        <a
          target="_blank"
          href={sfUrl.carePlan(sfPatientId!, data.id || undefined)}
          className="text-dark-green underline flex gap-1 text-[14px] items-center"
        >
          View details
          <FontAwesomeIcon
            icon={faArrowUpRightFromSquare}
            className="w-4 h-4"
          />
        </a>
      </div>
    </div>
  )
}

export default PatientConsent

