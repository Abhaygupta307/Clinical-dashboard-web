// @monogram/ui import removed
import { format, parse } from 'date-fns'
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

interface UseStepsColumnProps {
  onStatusChange: (
    stepId: string,
    newStatus: string | null,
    stepData: any
  ) => Promise<void>
}

export const useStepsColumn = ({
  onStatusChange,
}: UseStepsColumnProps): ColumnDef<StepCareGoalCompletion>[] => {
  const getDropdownOptions = (currentStatus: string | null) => {
    const options = []

    if (currentStatus === null) {
      options.push(
        { label: 'In Progress', value: 'In Progress' },
        { label: 'Completed', value: 'Completed' }
      )
    } else if (currentStatus === 'In Progress' || currentStatus === 'Open') {
      options.push(
        { label: 'None', value: null },
        { label: 'Completed', value: 'Completed' }
      )
    } else if (currentStatus === 'Completed') {
      options.push(
        { label: 'None', value: null },
        { label: 'In Progress', value: 'In Progress' }
      )
    }
    return options
  }

  const handleStatusSelect = async (
    stepData: any,
    newStatus: string | null
  ) => {
    const today = new Date().toISOString().split('T')[0]

    let payload: any = {
      Status__c: newStatus === 'In Progress' ? 'Open' : newStatus,
    }

    if (newStatus === null) {
      payload = {}
    } else if (newStatus === 'In Progress') {
      payload.Start_Date__c = today
    } else if (newStatus === 'Completed') {
      payload.Completion_Date__c = today
      if (!stepData.startDate) {
        payload.Start_Date__c = today
      }
    }

    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) {
        delete payload[key]
      }
    })
    await onStatusChange(stepData.id, newStatus, { ...stepData, ...payload })
  }

  return [
    {
      id: 'step',
      size: 300,
      accessorKey: 'step',
      header: () => <span>Step</span>,
      cell: ({ row }) => (
        <span className="text-neutral-dark">{row.getValue('step')}</span>
      ),
      enableSorting: false,
    },
    {
      id: 'status',
      size: 140,
      accessorKey: 'status',
      header: () => <span>Status</span>,
      cell: ({ row }) => {
        const status = row.original.status
        if (!status) {
          return <span className="text-neutral-dark">-</span>
        }
        const displayStatus = status === 'Open' ? 'In Progress' : status
        const chipVariant = status === 'Completed' ? 'success' : 'default'
        return <Chip variant={chipVariant}>{displayStatus}</Chip>
      },
      enableSorting: false,
    },
    {
      id: 'startDate',
      size: 140,
      accessorKey: 'startDate',
      header: () => <span>Start date</span>,
      cell: ({ row }) => {
        const date = row.original.startDate
        return date ? (
          format(parse(date, 'yyyy-MM-dd', new Date()), 'MM/dd/yyyy')
        ) : (
          <span className="text-neutral-dark">-</span>
        )
      },
      enableSorting: false,
      sortingFn: 'datetime',
    },

    {
      id: 'completedDate',
      size: 130,
      accessorKey: 'completedDate',
      header: () => <span>Completion date</span>,
      cell: ({ row }) => {
        const date = row.original.completedDate
        return date ? (
          format(parse(date, 'yyyy-MM-dd', new Date()), 'MM/dd/yyyy')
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
      cell: ({ row }) => {
        const currentStatus = row.original.status
        const options = getDropdownOptions(currentStatus)

        return (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                leftIcon={faEllipsis}
                className="self-center !max-w-max min-w-max rounded-[8px] p-[7px] min-h-max outline-none"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={-8} alignOffset={5}>
              {options.map((option) => (
                <DropdownMenuItem
                  key={option.label}
                  onSelect={() =>
                    handleStatusSelect(row.original, option.value)
                  }
                  className="text-neutral-dark cursor-pointer h-8 p-[6px]"
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
      enableSorting: false,
    },
  ]
}

