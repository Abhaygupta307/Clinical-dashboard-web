'use client'
import { capitalize } from '@/libs/utils'
import { taskUrgencyVariant } from '@/statics/constants'
import { Task } from '@/types/data'
// import {
//   faArrowUpRightFromSquare,
//   faCircleExclamation,
// } from '@fortawesome/pro-light-svg-icons'
// import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
// import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

import { useUrls } from '@/hooks/useUrls'
import { ColumnDef } from '@tanstack/react-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import dynamic from 'next/dynamic'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

export const columns = (sfPatientId: string): Omit<ColumnDef<Task>[], 'id'> => [
  {
    id: 'taskName',
    accessorKey: 'taskName',
    size: 150,
    header: 'Task',
    cell: ({ row }) => {
      if (sfPatientId) {
        return <span>{row.getValue('taskName')} </span>
      } else return null
    },
    enableSorting: false,
  },
  {
    id: 'dueDate',
    size: 130,
    accessorKey: 'dueDate',
    accessorFn: (row) => row.dueDate || undefined,
    header: ({ column }) => {
      return <span>Due Date</span>
    },
    cell: ({ row }) => (
      <span className="text-neutral-dark">
        {row.getValue('dueDate') ? (
          format(new Date(row.getValue('dueDate')), 'MM/dd/yy')
        ) : (
          <span className="text-meduim-warm-grey">No data</span>
        )}
      </span>
    ),
    sortingFn: 'datetime',
    sortUndefined: 1,
    enableSorting: true,
  },
  {
    id: 'urgency',
    size: 125,
    accessorFn: (row) =>
      row.urgency == 'Low' ? 0 : row.urgency == 'Normal' ? 1 : 2,
    header: () => <span className="text-center w-full ">Urgency</span>,
    cell: ({ row }) => {
      const urgencyLevel = row.getValue('urgency') as number
      const urgencyText = ['Low', 'Normal', 'High'][urgencyLevel]
      const isHighUrgency = urgencyLevel === 2

      return (
        <div className="flex justify-center items-center w-full">
          <Chip
            variant={taskUrgencyVariant[urgencyLevel]}
            icon={isHighUrgency ? faCircleExclamation : undefined}
          >
            {capitalize(urgencyText)}
          </Chip>
        </div>
      )
    },
    sortingFn: 'alphanumeric',
    enableSorting: false,
  },
  {
    id: 'id',
    accessorKey: 'id',
    size: 30,
    header: '',
    cell: ({ row }) => <TableAction row={row} patientId={sfPatientId} />,
    enableSorting: false,
  },
]

const TableAction = ({ row, patientId }: { row: any; patientId: string }) => {
  const { sfUrl } = useUrls()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="self-center !max-w-max min-w-max rounded-[8px] p-[7px] min-h-max">
          <FontAwesomeIcon
            icon={faEllipsis}
            className=" w-4 h-4 text-warm-grey"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={-8} alignOffset={5}>
        <DropdownMenuItem className="p-0">
          <a
            href={sfUrl.task(row.getValue('id'), patientId)}
            target="_blank"
            className="max-h-max p-[6px] self-center text-dark-green flex gap-[6px] leading-[20px] items-center text-[13px] font-normal hover:bg-surface-hover rounded-[8px]"
          >
            Open in Salesforce
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="w-3 h-3 text-warm-grey mb-[3px]"
            />
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

