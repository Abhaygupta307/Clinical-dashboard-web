'use client'
import * as React from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { format } from 'date-fns'
import { IViewAllAssessments } from '@/types/data'
import { ColumnDef } from '@tanstack/react-table'
export const viewAllAssessmentsColumn: ColumnDef<IViewAllAssessments>[] = [
  {
    id: 'checkbox',
    size: 20,
    cell: ({ row }) => {
      let localSelected = row.getIsSelected()

      return (
        <div className="flex items-center justify-center h-full mb-[3px]">
          <Checkbox
            checked={localSelected}
            onCheckedChange={(value) => {
              row.toggleSelected(!!value)
              localSelected = !!value
            }}
            aria-label="Select row"
          />
        </div>
      )
    },
    enableSorting: false,
    enableHiding: false,
  },

  {
    id: 'assessmentType',
    size: 180,
    accessorKey: 'assessmentType',
    header: () => {
      return <span className='mr-auto'>Assessment type</span>
    },
    accessorFn: (row) => row.assessmentType,
    cell: ({ row }) => {
      const assessmentType = row.original.assessmentType
      return assessmentType ? (
        <span className="capitalize">{assessmentType}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
  },
  {
    id: 'lastModifiedDate',
    size: 120,
    accessorKey: 'lastModifiedDate',
    header: () => {
      return <span className='mr-auto'>Last modified</span>
    },
    accessorFn: (row) => new Date(row.lastModifiedDate),
    cell: ({ row }) => {
      const date = row.original.lastModifiedDate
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
    id: 'startBy',
    size: 145,
    accessorKey: 'startBy',
    header: () => {
      return <span className='mr-auto'>Started by</span>
    },
    accessorFn: (row) => row.createdBy,
    cell: ({ row }) => {
      const createdBy = row.original.createdBy
      return createdBy ? (
        <span className="capitalize">{createdBy}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
  },
  {
    id: 'completedOnDate',
    size: 120,
    accessorKey: 'completedOnDate',
    header: () => {
      return <span className='mr-auto'>Completed on</span>
    },
    accessorFn: (row) => new Date(row.completedDate),
    cell: ({ row }) => {
      const date = row.original.completedDate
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
    id: 'completedBy',
    size: 145,
    accessorKey: 'completedBy',
    header: () => {
      return <span className='mr-auto'>Completed by</span>
    },
    accessorFn: (row) => row.completedBy,
    cell: ({ row }) => {
      const completedBy = row.original.completedBy
      return completedBy ? (
        <span className="capitalize">{completedBy}</span>
      ) : (
        <span className="text-meduim-warm-grey">N/A</span>
      )
    },
    enableSorting: false,
  },
]

