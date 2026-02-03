'use client'
import { useUrls } from '@/hooks/useUrls'
import { PathwayGoals } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { ColumnDef } from '@tanstack/react-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
export const pathwaygaolscolumn = (
  sfPatientId: string
): ColumnDef<PathwayGoals>[] => [
  {
    id: 'targetCompletionDate',
    size: 130,
    accessorFn: (row) => new Date(row.targetCompletionDate),
    cell: ({ row }) => {
      const targetCompletionDate =
        row.original.targetCompletionDate?.replaceAll(' ', '')
      return targetCompletionDate ? (
        <span className="capitalize">
          {format(new Date(row.getValue('targetCompletionDate')), 'MM/dd/yyyy')}
        </span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    header: 'Target Date',
    sortingFn: 'datetime',
    enableSorting: true,
  },

  {
    header: 'Goal Name',
    accessorKey: 'description',
    size: 130,
    cell: ({ row }: any) => {
      const description = row.getValue('description')
      return description ? (
        <span className="capitalize">{description}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
  },
  {
    header: 'Expected Outcome',
    accessorKey: 'expectedOutcome',
    size: 487,
    cell: ({ row }: any) => {
      const expectedOutcome = row.getValue('expectedOutcome')
      return expectedOutcome ? (
        <span className="capitalize">{expectedOutcome}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
  },
  {
    id: 'clinicalPriority',
    header: 'Priority',
    accessorKey: 'clinicalPriority',
    size: 130,
    cell: ({ row }: any) => {
      const clinicalPriority = row.getValue('clinicalPriority')
      return clinicalPriority ? (
        <span className="capitalize">{Math.floor(clinicalPriority)}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: true,
  },
  {
    header: 'Status',
    accessorKey: 'status',
    size: 80,
    cell: ({ row }: any) => {
      const status = row.getValue('status')
      return status ? (
        <span className="capitalize">{status}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
  },
  {
    id: 'id',
    accessorKey: 'id',
    size: 20,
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
            href={sfUrl.pathwayGoals(row.getValue('id'), patientId)}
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

