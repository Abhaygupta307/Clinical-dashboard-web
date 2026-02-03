'use client'
import { AdmissionHistoryItems } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { format } from 'date-fns'

import { useUrls } from '@/hooks/useUrls'
// import {
//   Button,
//   ColumnDef,
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,

import { Badge } from '@/components/ui/badge'
import dynamic from 'next/dynamic'
import { Row } from '@tanstack/react-table'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
export const admissionHistorycolumns = (
  sfPatientId: string
): ColumnDef<AdmissionHistoryItems>[] => [
  {
    id: 'admissionDate',
    size: 150,
    accessorKey: 'admissionDate',
    header: () => <span>Admission Date</span>,
    cell: ({ row }) => {
      const date = row.original.admissionDate
      return date ? (
        format(new Date(date), 'MM/dd/yyyy')
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
    sortingFn: 'datetime',
  },
  {
    id: 'dischargeDate',
    size: 150,
    accessorKey: 'dischargeDate',
    header: () => <span>Discharge Date</span>,
    cell: ({ row }) => {
      const date = row.original.dischargeDate
      return date ? (
        format(new Date(date), 'MM/dd/yyyy')
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
    sortingFn: 'datetime',
  },
  {
    id: 'admissionType',
    size: 340,
    accessorKey: 'admissionType',
    header: () => <span>Admission Type</span>,
    cell: ({ row }) => {
      const type = row.original.admissionReason
      return type ? (
        <span className="capitalize">{type}</span>
      ) : (
        <span className="text-meduim-warm-grey">No Data</span>
      )
    },
    enableSorting: false,
  },
  {
    id: 'admittingDiagnosis',
    size: 150,
    accessorKey: 'admittingDiagnosis',
    header: () => <span>Admitting Diagnosis</span>,
    cell: ({ row }) => {
      const diagnosis = row.original.admissionType
      return diagnosis ? (
        <span className="capitalize">{diagnosis}</span>
      ) : (
        <span className="text-meduim-warm-grey">No Data</span>
      )
    },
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

const TableAction = ({
  row,
  patientId,
}: {
  row: Row<AdmissionHistoryItems>
  patientId: string
}) => {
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
            href={sfUrl.admissionHistory(row.getValue('id'), patientId)}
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

