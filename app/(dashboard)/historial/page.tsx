'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Empty } from '@/components/ui/empty'
import { getHistorial, type Registro } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Search, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react'

const LIMIT = 20

export default function HistorialPage() {
  const [registros, setRegistros] = useState<Registro[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadHistorial()
  }, [page])

  const loadHistorial = async () => {
    setIsLoading(true)
    try {
      const data = await getHistorial(page, LIMIT)
      setRegistros(data.registros)
      setTotal(data.total)
    } catch (error) {
      console.error('Error loading historial:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const totalPages = Math.ceil(total / LIMIT)

  // Filter by search term
  const filteredRegistros = searchTerm
    ? registros.filter(r =>
      r.zona.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.fecha.includes(searchTerm)
    )
    : registros

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <h1 className="text-xl font-light text-foreground">Historial</h1>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar por zona o fecha..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-muted border-border text-foreground pl-10"
        />
      </div>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                <div key={i} className="h-12 bg-muted skeleton-shimmer rounded" />
              ))}
            </div>
          ) : filteredRegistros.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <FileSpreadsheet className="h-10 w-10 text-muted-foreground mb-4" />
              <h3 className="text-foreground font-medium mb-2">Sin registros</h3>
              <p className="text-muted-foreground text-sm">No se encontraron registros</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground font-normal">Zona</TableHead>
                    <TableHead className="text-muted-foreground font-normal">Fecha</TableHead>
                    <TableHead className="text-muted-foreground font-normal text-center">Temp °C</TableHead>
                    <TableHead className="text-muted-foreground font-normal text-center hidden sm:table-cell">Humedad %</TableHead>
                    <TableHead className="text-muted-foreground font-normal text-center hidden md:table-cell">Viento km/h</TableHead>
                    <TableHead className="text-muted-foreground font-normal">Estado</TableHead>
                    <TableHead className="text-muted-foreground font-normal hidden lg:table-cell">Notas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistros.map((registro, index) => (
                    <TableRow
                      key={registro.id}
                      className={cn(
                        'border-border',
                        index % 2 === 0 ? 'bg-card' : 'bg-[#1e1e1e]'
                      )}
                    >
                      <TableCell className="text-foreground">{registro.zona}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(registro.fecha).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </TableCell>
                      <TableCell className="text-foreground text-center">{registro.temperatura}</TableCell>
                      <TableCell className="text-foreground text-center hidden sm:table-cell">{registro.humedad}</TableCell>
                      <TableCell className="text-foreground text-center hidden md:table-cell">{registro.viento}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded text-xs',
                            registro.estado === 'normal' && 'bg-border text-foreground',
                            registro.estado === 'precaucion' && 'bg-warning/20 text-warning',
                            registro.estado === 'alerta' && 'bg-destructive/20 text-destructive'
                          )}
                        >
                          {registro.estado === 'normal' ? 'Normal' : registro.estado === 'precaucion' ? 'Precaución' : 'Alerta'}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground hidden lg:table-cell max-w-[200px] truncate">
                        {registro.notas || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Mostrando {((page - 1) * LIMIT) + 1} - {Math.min(page * LIMIT, total)} de {total}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="border-foreground/30 text-foreground hover:bg-muted disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Anterior</span>
                  </Button>

                  <span className="text-sm text-muted-foreground px-2">
                    {page} / {totalPages}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="border-foreground/30 text-foreground hover:bg-muted disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Siguiente</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
