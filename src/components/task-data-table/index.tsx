'use client'

import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useState } from 'react'
import { cn } from '@/libs/utils'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  onRowClick?: (_row: TData) => void
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onRowClick
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([
    {
      id: 'urgency',
      desc: true,
    },
    {
      id: 'dueDate',
      desc: false,
    },
  ])
  const [activeRow, setActiveRow] = useState<string | null>(null)
  const table = useReactTable({
    data,
    columns,
    enableSorting: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      columnVisibility: { id: false },
    },
    state: {
      sorting: sorting,
      pagination: {
        pageSize: 5,
        pageIndex: 0,
      },
    },
    enableMultiSort: true,
    // onSortingChange: setSorting,
  })

  return (
    <div className="border">
      <Table
        containerClassName={cn(['container-scroll'])}
      >
        <TableHeader className="bg-site-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead
                  className=''
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
              key={row.id}
              data-state={row.getIsSelected() && 'selected'}
              onClick={() => {
                if (onRowClick) {
                  onRowClick(row.original)
                }
              }}
              className={cn([
                'row-body text-[13px]',
                activeRow === row.id ? 'bg-site-neutral highlighted' : 'hover:bg-site-neutral',
              ])}
            >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                  key={cell.id}
                  className={cn(['',
                    activeRow === row.id ? 'bg-site-neutral' : '',
                  ])}
                  align={(cell.column.columnDef.meta as any)?.align}
                
                >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

