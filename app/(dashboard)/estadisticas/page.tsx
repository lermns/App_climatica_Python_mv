'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getEstadisticas, type Estadisticas } from '@/lib/api'
import { cn } from '@/lib/utils'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip
} from 'recharts'

const ZONAS = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']
const PERIODOS = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'semana', label: 'Esta semana' },
  { value: 'mes', label: 'Este mes' },
] as const

export default function EstadisticasPage() {
  const [zona, setZona] = useState('Centro')
  const [periodo, setPeriodo] = useState<'hoy' | 'semana' | 'mes'>('semana')
  const [stats, setStats] = useState<Estadisticas | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      setIsLoading(true)
      try {
        const data = await getEstadisticas(zona, periodo)
        setStats(data)
      } catch (error) {
        console.error('Error loading stats:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadStats()
  }, [zona, periodo])

  // Compute viento media from registros
  const vientoMedia = stats && stats.registros.length > 0
    ? Math.round(stats.registros.reduce((a, b) => a + b.viento, 0) / stats.registros.length)
    : 0

  const statCards = stats ? [
    { label: 'TEMP. MEDIA', value: `${stats.tempMedia}°C` },
    { label: 'HUMEDAD MEDIA', value: `${stats.humedadMedia}%` },
    { label: 'VIENTO MEDIO', value: `${vientoMedia} km/h` },
  ] : []

  // Prepare chart data
  const tempChartData = stats?.registros
    .slice()
    .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
    .map(r => ({
      fecha: r.fecha,
      temp: r.temperatura
    })) || []

  // Group by date for humidity bar chart
  const groupByDate = (key: 'humedad' | 'viento') => {
    const byDate = stats?.registros.reduce((acc, r) => {
      if (!acc[r.fecha]) acc[r.fecha] = { sum: 0, count: 0 }
      acc[r.fecha].sum += r[key]
      acc[r.fecha].count++
      return acc
    }, {} as Record<string, { sum: number; count: number }>) || {}

    return Object.entries(byDate)
      .map(([fecha, data]) => ({
        fecha,
        value: Math.round(data.sum / data.count)
      }))
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
  }

  const humedadChartData = groupByDate('humedad')
  const vientoChartData = groupByDate('viento')

  const tooltipStyle = {
    contentStyle: {
      backgroundColor: '#1a1a1a',
      border: '1px solid #2e2e2e',
      borderRadius: '8px',
      color: '#f0ebe0'
    },
    labelFormatter: (value: string) => {
      const date = new Date(value)
      return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <h1 className="text-xl font-light text-foreground">Estadísticas</h1>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label className="text-sm text-muted-foreground">Zona</Label>
              <Select value={zona} onValueChange={setZona}>
                <SelectTrigger className="bg-muted border-border text-foreground w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ZONAS.map((z) => (
                    <SelectItem key={z} value={z}>{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 space-y-2">
              <Label className="text-sm text-muted-foreground">Período</Label>
              <div className="flex gap-2">
                {PERIODOS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPeriodo(p.value)}
                    className={cn(
                      'flex-1 px-3 py-2 text-sm rounded-lg border transition-all duration-150',
                      periodo === p.value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:text-foreground'
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6 skeleton-shimmer h-24" />
          ))}
        </div>
      ) : stats && stats.registros.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statCards.map((stat) => (
              <Card key={stat.label} className="bg-card border-border">
                <CardContent className="p-6">
                  <p className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                  <p className="text-2xl lg:text-3xl font-light text-foreground mt-2">
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Temperature Chart */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h2 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-4">
                TENDENCIA DE TEMPERATURA
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={tempChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                    <XAxis
                      dataKey="fecha"
                      stroke="#9a9080"
                      fontSize={11}
                      tickFormatter={(value) => {
                        const date = new Date(value)
                        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
                      }}
                    />
                    <YAxis
                      stroke="#9a9080"
                      fontSize={11}
                      tickFormatter={(value) => `${value}°`}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle.contentStyle}
                      labelFormatter={tooltipStyle.labelFormatter}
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

          {/* Humidity Bar Chart */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h2 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-4">
                HUMEDAD PROMEDIO DIARIA
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={humedadChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                    <XAxis
                      dataKey="fecha"
                      stroke="#9a9080"
                      fontSize={11}
                      tickFormatter={(value) => {
                        const date = new Date(value)
                        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
                      }}
                    />
                    <YAxis
                      stroke="#9a9080"
                      fontSize={11}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle.contentStyle}
                      labelFormatter={tooltipStyle.labelFormatter}
                      formatter={(value: number) => [`${value}%`, 'Humedad']}
                    />
                    <Bar
                      dataKey="value"
                      fill="#b8a07a"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Wind Bar Chart */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h2 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-4">
                VELOCIDAD DE VIENTO PROMEDIO DIARIA
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vientoChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                    <XAxis
                      dataKey="fecha"
                      stroke="#9a9080"
                      fontSize={11}
                      tickFormatter={(value) => {
                        const date = new Date(value)
                        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
                      }}
                    />
                    <YAxis
                      stroke="#9a9080"
                      fontSize={11}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle.contentStyle}
                      labelFormatter={tooltipStyle.labelFormatter}
                      formatter={(value: number) => [`${value} km/h`, 'Viento']}
                    />
                    <Bar
                      dataKey="value"
                      fill="#7aab89"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No hay datos para el período seleccionado</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}