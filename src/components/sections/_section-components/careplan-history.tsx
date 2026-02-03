import useFetch from '@/hooks/useFetch'
import { useUrls } from '@/hooks/useUrls'
// import {
//   faArrowUpRightFromSquare,
//   faCircleExclamation,
//   faEllipsis,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { format } from 'date-fns'

interface CareplanHistoryProps {
  patientId: string
}

const CareplanHistory = ({ patientId }: CareplanHistoryProps) => {
  const { sfUrl } = useUrls()
  const { isLoading, data, error, refresh } = useFetch<any>(
    `/api/care-plan/history?patientId=${patientId}`
  )

  const skeletonLoader = (length: number) => {
    return (
      <>
        {new Array(length).fill(0).map((_, index) => (
          <div
            key={index}
            className="w-full h-[200px] animate-pulse bg-light-warm-grey dark:bg-gray-700 rounded-sm"
          ></div>
        ))}
      </>
    )
  }
  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>
        <Button
          onClick={() => refresh()}
          variant={'link'}
          className="hover:!bg-transparent dark:hover:!bg-transparent font-normal"
        >
          View approval history
        </Button>
      </DrawerTrigger>
      <DrawerContent className="max-h-full overflow-hidden">
        <DrawerHeader>
          <DrawerTitle>View approval history</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col h-[calc(100vh-41px)]">
          <div className="flex gap-4 p-4 justify-between items-center">
            <span className="text-xs font-normal text-neutral-secondary flex items-center gap-1">
              <FontAwesomeIcon icon={faCircleExclamation} className="w-3 h-3" />{' '}
              Showing status changes for past 90 days.
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={'outline'}
                  leftIcon={faEllipsis}
                  className="self-center !max-w-max min-w-max rounded-[8px] p-[7px] min-h-max"
                ></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-white z-[102] min-w-[130px] shadow-md rounded-[4px]"
              >
                <DropdownMenuItem className="p-0">
                  <a
                    href={sfUrl.carePlanHistory(patientId)}
                    target="_blank"
                    className="max-h-max py-3 px-4 self-center text-dark-green flex gap-[6px] items-center text-[13px] font-normal"
                  >
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="w-[10px] h-[10px] text-warm-grey"
                    />
                    View all records
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {/* sdf */}
          {isLoading ? (
            <div className="px-4 pb-4 flex flex-col gap-4">
              {skeletonLoader(7)}
            </div>
          ) : data && data.length > 0 && !error ? (
            <div className="px-4 flex flex-col gap-4 overflow-y-auto overflow-x-hidden mb-4 mac-scroll h-[calc(100vh-102px)]">
              {data.map((item: any, index: number) => (
                <div
                  key={index}
                  className="p-4 flex-col flex gap-4 border rounded-sm border-surface-border"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2 items-center">
                      <h4 className="text-dark-green font-semibold">
                        {item.stepName || 'Approval Request Submitted'}
                      </h4>
                      <Chip
                        variant={
                          item.status == 'Approved'
                            ? 'success'
                            : item.status == 'Rejected'
                            ? 'critical'
                            : 'info'
                        }
                        className="whitespace-nowrap"
                      >
                        {item.status == 'Started' ? 'Submitted' : item.status}
                      </Chip>
                    </div>
                    <span className="text-neutral-dark">
                      {format(new Date(item.date || null), 'MMM dd, Y')}
                    </span>
                  </div>
                  <span>{item.comment || 'No comments'}</span>
                  <div className="border-b w-full border-surface-border"></div>
                  <div className="flex gap-6 items-center">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-neutral-secondary">
                        Actual approver
                      </span>
                      <span className="text-neutral-dark">
                        {item.actualApprover}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-neutral-secondary">
                        Assigned to
                      </span>
                      <span className="text-neutral-dark">
                        {item.assignedTo}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <li className="flex justify-center items-center h-[calc(100vh-113px)]">
              No data found
            </li>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}

CareplanHistory.displayName = 'CareplanHistory'
export default CareplanHistory

