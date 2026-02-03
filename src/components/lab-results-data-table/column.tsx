'use client'

import { ColumnDef } from '@tanstack/react-table'
// @monogram/ui import removed
import { taskUrgencyVariant } from '@/statics/constants'
import { capitalize } from '@/libs/utils'

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type LabResult = {
  id: string
  test: string
  dueDate: string
  result: string
}

export const columns: ColumnDef<LabResult>[] = [
  {
    accessorKey: 'test',
    header: 'Test',
  },
  {
    accessorKey: 'dueDate',
    header: 'Due Date',
  },
  {
    accessorKey: 'result',
    header: 'Result',
    cell: ({ row }) => {
      return (
        <Chip
          variant={
            taskUrgencyVariant[row.getValue('result') as string] || 'default'
          }
        >
          {capitalize(row.getValue('result'))}
        </Chip>
      )
    },
  },
]

