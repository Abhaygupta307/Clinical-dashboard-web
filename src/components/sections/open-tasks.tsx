'use client'
import { columns } from '@/components/task-data-table/column'
import useFetch from '@/hooks/useFetch'
import { RootState } from '@/redux/store'
import { Task } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { useSelector } from 'react-redux'

export default function TaskOpen() {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { data, error, isLoading } = useFetch<Task[]>('/api/tasks')

  if (isLoading) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  if (!data) return null

  return (
    <CardContainer
      title="Outstanding Tasks"
      className=" pt-[20px] pb-4 relative"
    >
      <div className="absolute -top-10" id="task"></div>
      {sfPatientId && data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <GeneralDataTable
            columns={columns(sfPatientId)}
            data={data || []}
            className="max-h-[251px] table-head"
            isLoadingData={isLoading}
            loadingType="skeleton"
            defaultSort={[{ id: 'dueDate', desc: false }]}
            manualSorting={false}
            stickyRightColumn={1}
            stickyRightSpaces={[1, 12]}
          />
          <span className="text-neutral-secondary text-[11px] font-normal">
            Showing all {data.length} records.
          </span>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-col gap-2 py-6 items-center">
            <FontAwesomeIcon
              icon={faFileCircleInfo}
              className="text-neutral-secondary w-8 h-8"
            />
            <span>No outstanding tasks found.</span>
          </div>
        </div>
      )}
    </CardContainer>
  )
}

