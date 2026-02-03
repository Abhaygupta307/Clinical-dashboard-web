'use client'
import { useUrls } from '@/hooks/useUrls'
import { AthenaOrders } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-light-svg-icons'
// import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   Button,
//   ColumnDef,
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from '@monogram/ui'
import { Row } from '@tanstack/react-table'
import { format } from 'date-fns'
export const athenaOrdersColumn: ColumnDef<AthenaOrders>[] = [
  {
    id: 'athenaOrders',
    size: 153,
    accessorKey: 'athenaOrders',
    header: () => {
      return <span>Order ID</span>
    },
    accessorFn: (row) => `${row.athenaOrders}`,
    enableSorting: false,
  },
  {
    id: 'documentClass',
    size: 180,
    accessorKey: 'documentClass',
    header: () => {
      return <span>Document Class </span>
    },
    accessorFn: (row) => row.documentClass,
    enableSorting: false,
    sortingFn: 'datetime',
  },
  {
    id: 'documentDescription',
    size: 208,
    accessorKey: 'documentDescription',
    header: () => {
      return <span>Document Description </span>
    },
    accessorFn: (row) => row.documentDescription,
    enableSorting: false,
    sortingFn: 'datetime',
  },
  {
    id: 'orderCreatedDateTime',
    size: 230,
    accessorKey: 'orderCreatedDateTime',
    header: () => {
      return <span>Order Created Date & Time </span>
    },
    accessorFn: (row) => new Date(row.orderCreatedDateTime),
    cell: ({ row }) => {
      if (!row.original.orderCreatedDateTime?.replaceAll(' ', '')) return 'N/A'
      return `${format(
        new Date(row.original.orderCreatedDateTime),
        'MM/dd/yyyy hh:mm a'
      )}`
    },
    enableSorting: true,
    sortingFn: 'datetime',
  },
  {
    id: 'status',
    size: 140,
    accessorKey: 'status',
    header: () => <span>Status</span>,
    accessorFn: (row) => row.status,
    sortingFn: (rowA, rowB, columnId) => {
      const sortOrder = [
        'SUBMITTED',
        'SUBMIT',
        'PEND',
        'REVIEW',
        'PERFORM',
        'FOLLOWUP',
        'CLOSED',
        'CANCELLED',
        'DELETED',
      ]
      const statusA = rowA.getValue<string>(columnId)
      const statusB = rowB.getValue<string>(columnId)
      const indexA = sortOrder.indexOf(statusA)
      const indexB = sortOrder.indexOf(statusB)
      const adjustedIndexA = indexA === -1 ? sortOrder.length : indexA
      const adjustedIndexB = indexB === -1 ? sortOrder.length : indexB

      return adjustedIndexA - adjustedIndexB
    },
    enableSorting: true,
  },
  {
    id: 'id',
    accessorKey: 'id',
    size: 30,
    header: '',
    cell: ({ row }) => <TableAction row={row} />,
    enableSorting: false,
  },
]

const TableAction = ({ row }: { row: Row<AthenaOrders> }) => {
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
            href={sfUrl.athenaOrderDeeplink(row.getValue('id'))}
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

