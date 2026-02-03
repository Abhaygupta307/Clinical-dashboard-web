'use client'

import { useUrls } from '@/hooks/useUrls'
import { Gaps } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
// @monogram/ui import removed

import { Button } from '@/components/ui/button'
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

export const columns = (
  patientId: string,
  status: string
): ColumnDef<Gaps>[] => [
  {
    accessorKey: 'name',
    header: () => <span>Care Gap</span>,
    cell: ({ row }) => {
      const type = row.original.name
      return type ? (
        <span className="capitalize">{type}</span>
      ) : (
        <span className="text-meduim-warm-grey">No Data</span>
      )
    },
    size: 200,
  },
  {
    accessorFn: (row) =>
      status == 'Completed'
        ? row.resultDate
        : status == 'In-progress'
        ? row.resultDate
        : row.lastModifiedDate,
    header:
      status == 'Completed'
        ? 'Care gap result date'
        : status == 'In-progress'
        ? 'Progress date'
        : 'Last modified date',
    size: 205,
    cell: ({ row }) => {
      return status == 'Completed'
        ? row.original.resultDate || (
            <span className="text-meduim-warm-grey">No data</span>
          )
        : status == 'In-progress'
        ? row.original.resultDate || (
            <span className="text-meduim-warm-grey">No data</span>
          )
        : row.original.lastModifiedDate || (
            <span className="text-meduim-warm-grey">No data</span>
          )
    },
  },
  {
    id: 'id',
    accessorKey: 'id',
    size: 30,
    header: '',
    cell: ({ row }) => <TableAction row={row} patientId={patientId} />,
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
            href={sfUrl.gaps(row.getValue('id'), patientId)}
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

