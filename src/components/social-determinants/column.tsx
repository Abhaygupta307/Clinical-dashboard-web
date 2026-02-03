'use client'
import { useUrls } from '@/hooks/useUrls'
import { SocialDeterminant } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
import { ColumnDef } from '@tanstack/react-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export const socialDeterminantColumn = (
  sfPatientId: string
): ColumnDef<SocialDeterminant>[] => [
  {
    id: 'gapName',
    size: 253,
    // accessorKey: 'admissionDate',
    header: () => {
      return <span>Gap Name</span>
    },
    accessorFn: (row) => row.gapName,
    enableSorting: false,
  },
  {
    id: 'status',
    size: 241,
    // accessorKey: 'dischargeDate',
    header: () => {
      return <span>Status</span>
    },
    accessorFn: (row) =>
      row.status == 'Receiving Services' ? 'Referred' : 'Not Referred',
    enableSorting: false,
  },
  {
    id: 'referred',
    size: 230,
    // accessorKey: 'admissionType',
    header: () => {
      return <span>Referral Status</span>
    },
    accessorFn: (row) => row.status,
    cell: ({ row }) => {
      return (
        <span className={row.original.status ? '' : 'text-meduim-warm-grey'}>
          {row.original.status || 'No Data'}
        </span>
      )
    },
    enableSorting: false,
  },
  {
    id: 'communityBasedOrganization',
    size: 230,
    // accessorKey: 'admittingDiagnosis',
    header: () => {
      return <span>Community-Based Organisation</span>
    },
    cell: ({ row }) => {
      return (
        <span
          className={
            row.original.communityBasedOrganization
              ? ''
              : 'text-meduim-warm-grey'
          }
        >
          {row.original.communityBasedOrganization || 'No Data'}
        </span>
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
            href={sfUrl.socialDeterminant(row.getValue('id'), patientId)}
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

