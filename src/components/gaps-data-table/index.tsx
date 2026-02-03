'use client'

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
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
  className?: string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onRowClick,
  className
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    
  })
  const [activeRow, setActiveRow] = useState<string | null>(null)

  return (
    <div className="border  max-h-[300px]">
      <Table      
      containerClassName={cn(['max-h-[270px] container-scroll', className])}
      >
        <TableHeader className="bg-site-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead  className=''
                  key={header.id}>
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
                    style={{ width: cell.column.getSize() + 'px' }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center" >
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

