'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getDashboardStats, type Registro } from '@/lib/api'
import { cn } from '@/lib/utils'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts'

interface DashboardStats {
  zonasActivas: number
  alertasHoy: number
  registrosSemana: number
  tempMedia: number
  ultimosRegistros: Registro[]
  zonasEstado: Array<{ zona: string; estado: 'normal' | 'precaucion' | 'alerta' }>
  tempSemana: Array<{ fecha: string; temp: number }>
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      setIsLoading(true)
      const data = await getDashboardStats()
      setStats(data)
      setIsLoading(false)
    }
    loadStats()
  }, [])

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <h1 className="text-xl font-light text-foreground">Inicio</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6 skeleton-shimmer h-24" />
          ))}
        </div>
        <div className="bg-card border border-border rounded-xl p-6 skeleton-shimmer h-48" />
        <div className="bg-card border border-border rounded-xl p-6 skeleton-shimmer h-64" />
      </div>
    )
  }

  if (!stats) return null

  const kpis = [
    { label: 'ZONAS ACTIVAS', value: stats.zonasActivas },
    { label: 'ALERTAS HOY', value: stats.alertasHoy },
    { label: 'REGISTROS SEMANA', value: stats.registrosSemana },
    { label: 'TEMP. MEDIA', value: `${stats.tempMedia}°C` },
  ]

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <h1 className="text-xl font-light text-foreground">Inicio</h1>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="bg-card border-border">
            <CardContent className="p-6">
              <p className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
                {kpi.label}
              </p>
              <p className="text-2xl lg:text-3xl font-light text-foreground mt-2">
                {kpi.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Zone Status */}
      <div>
        <h2 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-3">
          ESTADO POR ZONA
        </h2>
        <div className="flex flex-wrap gap-2">
          {stats.zonasEstado.map((zona) => (
            <span
              key={zona.zona}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-normal',
                zona.estado === 'normal' && 'bg-border text-foreground',
                zona.estado === 'precaucion' && 'bg-warning/20 text-warning border border-warning/30',
                zona.estado === 'alerta' && 'bg-destructive/20 text-destructive border border-destructive/30'
              )}
            >
              {zona.zona}
            </span>
          ))}
        </div>
      </div>
      
      {/* Temperature Chart */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <h2 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-4">
            TEMPERATURA ÚLTIMOS 7 DÍAS
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.tempSemana}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                <XAxis 
                  dataKey="fecha" 
                  stroke="#9a9080" 
                  fontSize={11}
                  tickFormatter={(value) => {
                    const date = new Date(value)
                    return date.toLocaleDateString('es-ES', { weekday: 'short' })
                  }}
                />
                <YAxis 
                  stroke="#9a9080" 
                  fontSize={11}
                  tickFormatter={(value) => `${value}°`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a1a',
                    border: '1px solid #2e2e2e',
                    borderRadius: '8px',
                    color: '#f0ebe0'
                  }}
                  labelFormatter={(value) => {
                    const date = new Date(value)
                    return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })
                  }}
                  formatter={(value: number) => [`${value}°C`, 'Temperatura']}
                />
                <Line 
                  type="monotone" 
                  dataKey="temp" 
                  stroke="#5b8fa8" 
                  strokeWidth={2}
                  dot={{ fill: '#5b8fa8', strokeWidth: 0, r: 4 }}
                  activeDot={{ fill: '#5b8fa8', strokeWidth: 0, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      {/* Recent Records Table */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <h2 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-4">
            ÚLTIMOS REGISTROS
          </h2>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground font-normal">Zona</TableHead>
                <TableHead className="text-muted-foreground font-normal">Fecha</TableHead>
                <TableHead className="text-muted-foreground font-normal text-right">Temp °C</TableHead>
                <TableHead className="text-muted-foreground font-normal text-right hidden sm:table-cell">Humedad %</TableHead>
                <TableHead className="text-muted-foreground font-normal text-right hidden md:table-cell">Viento km/h</TableHead>
                <TableHead className="text-muted-foreground font-normal">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.ultimosRegistros.map((registro, index) => (
                <TableRow 
                  key={registro.id} 
                  className={cn(
                    'border-border',
                    index % 2 === 0 ? 'bg-card' : 'bg-[#1e1e1e]'
                  )}
                >
                  <TableCell className="text-foreground">{registro.zona}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(registro.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                  </TableCell>
                  <TableCell className="text-foreground text-right">{registro.temperatura}</TableCell>
                  <TableCell className="text-foreground text-right hidden sm:table-cell">{registro.humedad}</TableCell>
                  <TableCell className="text-foreground text-right hidden md:table-cell">{registro.viento}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  )
}
