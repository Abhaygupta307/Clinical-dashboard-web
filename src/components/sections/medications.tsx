'use client'
import { medicationColumn } from '@/components/medications/column'
// @monogram/ui import removed
import useFetch from '@/hooks/useFetch'
import { MedicationItem } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed

function MedicationPage() {
  const { data, error, isLoading } =
    useFetch<MedicationItem[]>('/api/medications')

  if (isLoading) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <CardContainer title="Medications" className="relative">
      <div className="absolute -top-10" id="medication"></div>
      {data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="w-full border text-card-foreground rounded-[4px] ">
            <GeneralDataTable
              columns={medicationColumn}
              isLoadingData={isLoading}
              loadingType="skeleton"
              data={data || []}
              manualSorting={false}
            />
          </div>
          <span className="text-neutral-secondary text-[11px]">
            Showing all {data.length} records.
          </span>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-col gap-2 py-6 items-center">
            <FontAwesomeIcon
              icon={faFileCircleInfo}
              className="text-meduim-warm-grey w-8 h-8"
            />
            <span>No medication found.</span>
          </div>
        </div>
      )}
    </CardContainer>
  )
}

export default MedicationPage

