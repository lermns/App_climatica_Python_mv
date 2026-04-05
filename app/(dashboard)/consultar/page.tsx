'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getRegistros, type Registro } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Search, Download, FileSpreadsheet } from 'lucide-react'

const ZONAS = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']

export default function ConsultarZonaPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [registros, setRegistros] = useState<Registro[]>([])

  const [zona, setZona] = useState('all')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setHasSearched(true)

    try {
      const data = await getRegistros({
        zona: zona === 'all' ? undefined : zona,
        desde: desde || undefined,
        hasta: hasta || undefined
      })
      setRegistros(data)
    } catch (error) {
      console.error('Error fetching registros:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const exportToCSV = () => {
    if (registros.length === 0) return

    const headers = ['Zona', 'Fecha', 'Temperatura (°C)', 'Humedad (%)', 'Viento (km/h)', 'Estado', 'Notas']
    const rows = registros.map(r => [
      r.zona,
      r.fecha,
      r.temperatura.toString(),
      r.humedad.toString(),
      r.viento.toString(),
      r.estado,
      r.notas || ''
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `registros_${zona === 'all' ? 'todas' : zona}_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <h1 className="text-xl font-light text-foreground">Consultar por Zona</h1>

      {/* Filter Form */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label className="text-sm text-muted-foreground">Zona</Label>
              <Select value={zona} onValueChange={setZona}>
                <SelectTrigger className="bg-muted border-border text-foreground w-full">
                  <SelectValue placeholder="Todas las zonas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las zonas</SelectItem>
                  {ZONAS.map((z) => (
                    <SelectItem key={z} value={z}>{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 space-y-2">
              <Label className="text-sm text-muted-foreground">Desde</Label>
              <Input
                type="date"
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
                className="bg-muted border-border text-foreground"
              />
            </div>

            <div className="flex-1 space-y-2">
              <Label className="text-sm text-muted-foreground">Hasta</Label>
              <Input
                type="date"
                value={hasta}
                onChange={(e) => setHasta(e.target.value)}
                className="bg-muted border-border text-foreground"
              />
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-primary text-primary-foreground hover:bg-[#3a5070] transition-colors duration-150 mb-2"
              >
                <Search className="h-4 w-4 mr-2" />
                Buscar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {hasSearched && (
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-12 bg-muted skeleton-shimmer rounded" />
                ))}
              </div>
            ) : registros.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <FileSpreadsheet className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="text-foreground font-medium mb-2">Sin registros</h3>
                <p className="text-muted-foreground text-sm">No se encontraron registros para esta búsqueda</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-muted-foreground">
                    {registros.length} registro{registros.length !== 1 ? 's' : ''} encontrado{registros.length !== 1 ? 's' : ''}
                  </p>
                  {/* <Button
                    variant="outline"
                    size="sm"
                    onClick={exportToCSV}
                    className="border-foreground/30 text-foreground hover:bg-muted"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Exportar CSV
                  </Button> */}
                </div>

                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground font-normal">Zona</TableHead>
                      <TableHead className="text-muted-foreground font-normal">Fecha</TableHead>
                      <TableHead className="text-muted-foreground font-normal text-center">Temp °C</TableHead>
                      <TableHead className="text-muted-foreground font-normal text-center hidden sm:table-cell">Humedad %</TableHead>
                      <TableHead className="text-muted-foreground font-normal text-center hidden md:table-cell">Viento km/h</TableHead>
                      <TableHead className="text-muted-foreground font-normal">Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registros.map((registro, index) => (
                      <TableRow
                        key={registro.id}
                        className={cn(
                          'border-border',
                          index % 2 === 0 ? 'bg-card' : 'bg-[#1e1e1e]'
                        )}
                      >
                        <TableCell className="text-foreground">{registro.zona}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(registro.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}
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
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}