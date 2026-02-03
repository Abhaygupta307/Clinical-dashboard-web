import { Chip } from '@monogram/ui'
import { format } from 'date-fns'
import { faEllipsis } from '@fortawesome/pro-regular-svg-icons'
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuContent,
  Button,
  ColumnDef,
} from '@monogram/ui'
import { StepCareGoalCompletion } from '@/types/data'

export const useStepsColumn = (
  handleEditClick: (rowData: any) => void
): ColumnDef<StepCareGoalCompletion>[] => {
  return [
    {
      id: 'step',
      size: 340,
      accessorKey: 'step',
      header: () => <span>Step</span>,
      cell: ({ row }) => (
        <span className="text-neutral-dark">{row.getValue('step')}</span>
      ),
      enableSorting: false,
    },
    {
      id: 'startDate',
      size: 150,
      accessorKey: 'startDate',
      header: () => <span>Start date</span>,
      cell: ({ row }) => {
        const date = row.original.startDate
        return date ? (
          format(new Date(date), 'MM/dd/yyyy')
        ) : (
          <span className="text-neutral-dark">-</span>
        )
      },
      enableSorting: false,
      sortingFn: 'datetime',
    },
    {
      id: 'status',
      size: 120,
      accessorKey: 'status',
      header: () => <span>Status</span>,
      cell: ({ row }) => {
        const status = row.original.status
        if (!status) {
          return <span className="text-neutral-dark">-</span>
        }
        return (
          <Chip variant={status == 'Completed' ? 'success' : 'default'}>
            {status}
          </Chip>
        )
      },
      enableSorting: false,
    },
    {
      id: 'completedDate',
      size: 180,
      accessorKey: 'completedDate',
      header: () => <span>Completion date</span>,
      cell: ({ row }) => {
        const date = row.original.completedDate
        return date ? (
          format(new Date(date), 'MM/dd/yyyy')
        ) : (
          <span className="text-neutral-dark">-</span>
        )
      },
      enableSorting: false,
      sortingFn: 'datetime',
    },
    {
      id: 'actions',
      accessorKey: 'id',
      size: 30,
      header: '',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              leftIcon={faEllipsis}
              className="self-center !max-w-max min-w-max rounded-[8px] p-[7px] min-h-max outline-none"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={-8} alignOffset={5}>
            <DropdownMenuItem
              onSelect={() => handleEditClick(row.original)}
              className="text-neutral-dark cursor-pointer h-8 p-[6px]"
            >
              Edit goal steps
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      enableSorting: false,
    },
  ]
}
