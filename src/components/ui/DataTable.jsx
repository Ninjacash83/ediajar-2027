import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";

export default function DataTable({ 
  columns, 
  data, 
  isLoading, 
  onEdit, 
  onDelete,
  actions,
  emptyMessage = "Tidak ada data"
}) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50/80">
              <TableHead className="font-semibold text-gray-700 w-12">No</TableHead>
              {columns.map((col, idx) => (
                <TableHead key={idx} className="font-semibold text-gray-700">
                  {col.label || col.header}
                </TableHead>
              ))}
              {(onEdit || onDelete || actions) && (
                <TableHead className="font-semibold text-gray-700 text-center w-32">Aksi</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell 
                  colSpan={columns.length + 2} 
                  className="text-center py-12 text-gray-500"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, rowIdx) => (
                <TableRow key={row.id || rowIdx} className="hover:bg-gray-50/50 transition-colors">
                  <TableCell className="font-medium text-gray-500">{rowIdx + 1}</TableCell>
                  {columns.map((col, colIdx) => (
                    <TableCell key={colIdx}>
                      {col.render
                        ? col.render(row)
                        : typeof (col.key || col.accessor) === 'function'
                          ? (col.key || col.accessor)(row)
                          : row[col.key || col.accessor]}
                    </TableCell>
                  ))}
                  {(onEdit || onDelete || actions) && (
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        {actions && actions(row)}
                        {onEdit && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(row)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        {onDelete && (
                           <Button
                             variant="ghost"
                             size="icon"
                             onClick={() => onDelete(row)}
                             className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                           >
                             <Trash2 className="h-4 w-4" />
                           </Button>
                         )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}