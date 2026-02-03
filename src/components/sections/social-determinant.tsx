'use client'
import { socialDeterminantColumn } from '@/components/social-determinants/column'
import useFetch from '@/hooks/useFetch'
import { RootState } from '@/redux/store'
import { SocialDeterminant } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

import { useEffect } from 'react'
import { useSelector } from 'react-redux'

function SocialDeterminantPage() {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { data, error, isLoading, refresh } = useFetch<SocialDeterminant[]>(
    '/api/social-determinant?patientId=' + sfPatientId,
    'json',
    false
  )

  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  if (isLoading || !data) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <div className="border rounded-[4px] p-4 relative">
      <h2 className="text-lg font-semibold mb-4">Social Determinants of Health</h2>
      <div className="absolute -top-10" id="social-determinant"></div>
      <div className="flex flex-col gap-2">
        {data && data.length > 0 ? (
          <div className="flex flex-col gap-2">
            <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
              {/* GeneralDataTable replaced with simple list display */}
              <div className="divide-y">
                {data.map((item, idx) => (
                  <div key={idx} className="p-3 flex justify-between">
                    <span>{item.gapName}</span>
                    <span>{item.status === 'Receiving Services' ? 'Referred' : 'Not Referred'}</span>
                  </div>
                ))}
              </div>
            </div>
            <span className="text-neutral-secondary  font-normal text-[12px]">
              Showing all {data?.length} records.
            </span>
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex flex-col gap-2 py-6 items-center">
              {/* <FontAwesomeIcon
                icon={faFileCircleInfo}
                className="text-meduim-warm-grey w-8 h-8"
              /> */}
              <span>No social determinant found.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SocialDeterminantPage

