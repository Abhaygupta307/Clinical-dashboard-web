'use client'
import { columns } from '@/components/task-data-table/column'
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { Task } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// GeneralDataTable and CardContainer removed - custom components needed
import { useContext } from 'react'

export default function TaskOpen() {
  const { sfPatientId } = useContext(PatientContext)
  const { data, error, isLoading } = useFetch<Task[]>('/api/tasks')

  if (isLoading) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  if (error) throw new Error('task open fetch error')
  if (!data) return null

  return (
    <CardContainer
      id="task"
      title="Outstanding Tasks"
      className=" pt-[20px] pb-4"
    >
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
      {/* {sfPatientId && data && data.length > 0 && (
        <a
          className="button button--secondary text-surface-border font-medium text-[13px] leading-5  mt-4 "
          href={sfUrl.allTasks(sfPatientId)}
          target="_blank"
        >
          More details
        </a>
      )} */}
    </CardContainer>
  )
}
