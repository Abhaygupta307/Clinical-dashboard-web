'use client'
import { useUrls } from '@/hooks/useUrls'
import { ClinicalIntervention } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
// ColumnDef removed - use native TypeScript types
import { format } from 'date-fns'
// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

export const clinicalInterventionColumn = (
  sfPatientId: string
): ColumnDef<ClinicalIntervention>[] => [
  {
    id: 'goalAssignmentGoalType',
    size: 237,
    accessorKey: 'goalAssignmentGoalType',
    header: () => {
      return <span>Clinical Intervention Name</span>
    },
    accessorFn: (row) => row.goalAssignmentGoalType,
    enableSorting: false,
  },
  {
    id: 'subject',
    size: 350,
    accessorKey: 'subject',
    header: () => {
      return <span>Task Name</span>
    },
    accessorFn: (row) => row.subject,
    enableSorting: false,
  },
  {
    id: 'dueDate',
    size: 190,
    accessorKey: 'dueDate',
    header: () => {
      return <span>Task Due Date</span>
    },
    accessorFn: (row) => new Date(row.dueDate),
    cell: ({ row }) => {
      if (!row.original.dueDate?.replaceAll(' ', '')) return 'N/A'
      return `${format(new Date(row.original.dueDate), 'MM/dd/yyyy')}`
    },
    enableSorting: true,
    sortingFn: 'datetime',
  },
  {
    id: 'status',
    size: 120,
    accessorKey: 'status',
    header: () => {
      return <span>Status</span>
    },
    accessorFn: (row) => row.status,
    enableSorting: false,
  },
  {
    id: 'goalAssignment',
    accessorKey: 'goalAssignment',
    size: 30,
    header: '',
    cell: ({ row }) => <TableAction row={row} patientId={sfPatientId} />,
    enableSorting: false,
  },
]

const TableAction = ({ row, patientId }: { row: any; patientId: string }) => {
  const { sfUrl } = useUrls()
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          leftIcon={faEllipsis}
          className="self-center !max-w-max min-w-max rounded-[8px] p-[7px] min-h-max outline-none"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={-8} alignOffset={5}>
        <DropdownMenuItem className="p-0">
          <a
            href={sfUrl.newClinicalIntervention(
              row.getValue('goalAssignment'),
              patientId
            )}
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

