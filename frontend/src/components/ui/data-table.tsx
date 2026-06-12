"use client"

import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Pagination } from "@/components/ui/pagination"

interface PaginationMeta {
  total: number
  page: number
  page_size: number
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  meta?: PaginationMeta
  onPageChange?: (page: number) => void
  itemLabel?: string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  meta,
  onPageChange,
  itemLabel = "éléments"
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel()
  })

  const hasPagination = meta && onPageChange

  return (
    <div className="border-border overflow-hidden rounded-lg border">
      <Table className="bg-surface-light dark:bg-surface-dark">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                Aucun résultat.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {hasPagination && Math.ceil(meta.total / meta.page_size) > 1 && (
        <Pagination
          currentPage={meta.page}
          totalPages={Math.ceil(meta.total / meta.page_size)}
          totalItems={meta.total}
          itemsPerPage={meta.page_size}
          onPageChange={onPageChange}
          itemLabel={itemLabel}
        />
      )}
    </div>
  )
}
