'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Empty } from '@/components/ui/empty'
import { getAlertas, type Alerta } from '@/lib/api'
import { cn } from '@/lib/utils'
import { AlertTriangle, Thermometer, Wind, Droplets, Filter } from 'lucide-react'

const ZONAS = ['', 'Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']
const TIPOS = [
  { value: '', label: 'Todos los tipos' },
  { value: 'calor', label: 'Calor' },
  { value: 'viento', label: 'Viento' },
  { value: 'humedad', label: 'Humedad' },
]

export default function AlertasPage() {
  const [alertas, setAlertas] = useState<Alerta[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  
  const [zona, setZona] = useState('')
  const [tipo, setTipo] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')

  useEffect(() => {
    loadAlertas()
  }, [])

  const loadAlertas = async () => {
    setIsLoading(true)
    try {
      const data = await getAlertas({
        zona: zona || undefined,
        tipo: tipo || undefined,
        desde: desde || undefined,
        hasta: hasta || undefined
      })
      setAlertas(data)
    } catch (error) {
      console.error('Error loading alertas:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFilter = async (e: React.FormEvent) => {
    e.preventDefault()
    await loadAlertas()
  }

  const getAlertIcon = (tipo: string) => {
    switch (tipo) {
      case 'calor':
        return <Thermometer className="h-5 w-5" />
      case 'viento':
        return <Wind className="h-5 w-5" />
      case 'humedad':
        return <Droplets className="h-5 w-5" />
      default:
        return <AlertTriangle className="h-5 w-5" />
    }
  }

  const getAlertStyles = (alerta: Alerta) => {
    if (alerta.nivel === 'alerta') {
      return {
        border: 'border-l-destructive',
        icon: 'text-destructive',
        badge: 'bg-destructive/20 text-destructive'
      }
    }
    if (alerta.tipo === 'humedad') {
      return {
        border: 'border-l-info',
        icon: 'text-info',
        badge: 'bg-info/20 text-info'
      }
    }
    return {
      border: 'border-l-warning',
      icon: 'text-warning',
      badge: 'bg-warning/20 text-warning'
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-light text-foreground">Alertas</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          className="border-foreground/30 text-foreground hover:bg-muted"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filtros
        </Button>
      </div>
      
      {/* Filters */}
      {showFilters && (
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Zona</Label>
                <Select value={zona} onValueChange={setZona}>
                  <SelectTrigger className="bg-muted border-border text-foreground w-full">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todas las zonas</SelectItem>
                    {ZONAS.filter(z => z).map((z) => (
                      <SelectItem key={z} value={z}>{z}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Tipo</Label>
                <Select value={tipo} onValueChange={setTipo}>
                  <SelectTrigger className="bg-muted border-border text-foreground w-full">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPOS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Desde</Label>
                <Input
                  type="date"
                  value={desde}
                  onChange={(e) => setDesde(e.target.value)}
                  className="bg-muted border-border text-foreground"
                />
              </div>
              
              <div className="space-y-2">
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
                  className="w-full bg-primary text-primary-foreground hover:bg-[#3a5070] transition-colors duration-150"
                >
                  Aplicar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      
      {/* Alerts List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6 skeleton-shimmer h-24" />
          ))}
        </div>
      ) : alertas.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="p-12">
            <Empty
              icon={<AlertTriangle className="h-10 w-10 text-muted-foreground" />}
              title="Sin alertas"
              description="No hay alertas para los filtros seleccionados"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alertas.map((alerta) => {
            const styles = getAlertStyles(alerta)
            
            return (
              <Card 
                key={alerta.id} 
                className={cn('bg-card border-border border-l-4', styles.border)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={cn('mt-0.5', styles.icon)}>
                      {getAlertIcon(alerta.tipo)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn('px-2 py-0.5 rounded text-xs font-medium', styles.badge)}>
                          {alerta.nivel === 'alerta' ? 'ALERTA' : 'PRECAUCIÓN'}
                        </span>
                        <span className="text-sm text-foreground font-medium">
                          {alerta.mensaje}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>{alerta.zona}</span>
                        <span>
                          {new Date(alerta.fecha).toLocaleDateString('es-ES', { 
                            day: 'numeric', 
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        <span>
                          Valor: {alerta.valor}{alerta.tipo === 'calor' ? '°C' : alerta.tipo === 'viento' ? ' km/h' : '%'}
                        </span>
                      </div>
                    </div>
                    
                    {!alerta.leida && (
                      <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2" />
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
