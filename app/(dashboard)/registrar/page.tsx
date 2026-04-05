'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createRegistro, type Alerta } from '@/lib/api'
import { cn } from '@/lib/utils'

const ZONAS = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']

interface FieldError {
  temperatura?: string
  humedad?: string
  viento?: string
}

export default function RegistrarClimaPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [alertas, setAlertas] = useState<Alerta[]>([])
  const [errors, setErrors] = useState<FieldError>({})
  
  const [zona, setZona] = useState('')
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0])
  const [temperatura, setTemperatura] = useState('')
  const [humedad, setHumedad] = useState('')
  const [viento, setViento] = useState('')
  const [notas, setNotas] = useState('')

  const validateFields = (): boolean => {
    const newErrors: FieldError = {}
    
    const temp = parseFloat(temperatura)
    if (isNaN(temp) || temp < -20 || temp > 50) {
      newErrors.temperatura = 'Valor debe estar entre -20 y 50°C'
    }
    
    const hum = parseFloat(humedad)
    if (isNaN(hum) || hum < 0 || hum > 100) {
      newErrors.humedad = 'Valor debe estar entre 0 y 100%'
    }
    
    const vien = parseFloat(viento)
    if (isNaN(vien) || vien < 0 || vien > 150) {
      newErrors.viento = 'Valor debe estar entre 0 y 150 km/h'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(false)
    setAlertas([])
    
    if (!validateFields()) return
    if (!zona) return
    
    setIsLoading(true)
    
    try {
      const result = await createRegistro({
        zona,
        fecha,
        temperatura: parseFloat(temperatura),
        humedad: parseFloat(humedad),
        viento: parseFloat(viento),
        notas: notas || undefined
      })
      
      setSuccess(true)
      setAlertas(result.alertas)
      
      // Reset form
      setZona('')
      setFecha(new Date().toISOString().split('T')[0])
      setTemperatura('')
      setHumedad('')
      setViento('')
      setNotas('')
      setErrors({})
    } catch (error) {
      console.error('Error creating registro:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <Card className="bg-card border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-light text-foreground">
            Nuevo Registro Climático
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Zona */}
            <div className="space-y-2">
              <Label htmlFor="zona" className="text-sm text-muted-foreground">
                Zona
              </Label>
              <Select value={zona} onValueChange={setZona} required>
                <SelectTrigger className="bg-muted border-border text-foreground w-full">
                  <SelectValue placeholder="Seleccionar zona" />
                </SelectTrigger>
                <SelectContent>
                  {ZONAS.map((z) => (
                    <SelectItem key={z} value={z}>{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Fecha */}
            <div className="space-y-2">
              <Label htmlFor="fecha" className="text-sm text-muted-foreground">
                Fecha
              </Label>
              <Input
                id="fecha"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
                className="bg-muted border-border text-foreground"
              />
            </div>
            
            {/* Temperatura */}
            <div className="space-y-2">
              <Label htmlFor="temperatura" className="text-sm text-muted-foreground">
                Temperatura °C
                <span className="text-text-muted ml-2 text-xs">(-20 a 50)</span>
              </Label>
              <Input
                id="temperatura"
                type="number"
                step="0.1"
                value={temperatura}
                onChange={(e) => setTemperatura(e.target.value)}
                placeholder="25.5"
                required
                className={cn(
                  'bg-muted border-border text-foreground',
                  errors.temperatura && 'border-destructive'
                )}
              />
              {errors.temperatura && (
                <p className="text-xs text-destructive">{errors.temperatura}</p>
              )}
            </div>
            
            {/* Humedad */}
            <div className="space-y-2">
              <Label htmlFor="humedad" className="text-sm text-muted-foreground">
                Humedad %
                <span className="text-text-muted ml-2 text-xs">(0 a 100)</span>
              </Label>
              <Input
                id="humedad"
                type="number"
                value={humedad}
                onChange={(e) => setHumedad(e.target.value)}
                placeholder="65"
                required
                className={cn(
                  'bg-muted border-border text-foreground',
                  errors.humedad && 'border-destructive'
                )}
              />
              {errors.humedad && (
                <p className="text-xs text-destructive">{errors.humedad}</p>
              )}
            </div>
            
            {/* Viento */}
            <div className="space-y-2">
              <Label htmlFor="viento" className="text-sm text-muted-foreground">
                Viento km/h
                <span className="text-text-muted ml-2 text-xs">(0 a 150)</span>
              </Label>
              <Input
                id="viento"
                type="number"
                value={viento}
                onChange={(e) => setViento(e.target.value)}
                placeholder="20"
                required
                className={cn(
                  'bg-muted border-border text-foreground',
                  errors.viento && 'border-destructive'
                )}
              />
              {errors.viento && (
                <p className="text-xs text-destructive">{errors.viento}</p>
              )}
            </div>
            
            {/* Notas */}
            <div className="space-y-2">
              <Label htmlFor="notas" className="text-sm text-muted-foreground">
                Notas adicionales
                <span className="text-text-muted ml-2 text-xs">(opcional)</span>
              </Label>
              <Textarea
                id="notas"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={3}
                placeholder="Observaciones del registro..."
                className="bg-muted border-border text-foreground resize-none"
              />
            </div>
            
            <Button
              type="submit"
              disabled={isLoading || !zona}
              className="w-full bg-primary text-primary-foreground hover:bg-[#3a5070] transition-colors duration-150"
            >
              {isLoading ? 'Guardando...' : 'Guardar Registro'}
            </Button>
          </form>
          
          {/* Success Message */}
          {success && (
            <div className="mt-6 p-4 bg-card border-l-4 border-success rounded">
              <p className="text-foreground text-sm">Registro guardado correctamente</p>
            </div>
          )}
          
          {/* Alerts */}
          {alertas.length > 0 && (
            <div className="mt-4 space-y-3">
              {alertas.map((alerta) => (
                <div
                  key={alerta.id}
                  className={cn(
                    'p-4 bg-card border-l-4 rounded',
                    alerta.nivel === 'alerta' && 'border-destructive',
                    alerta.nivel === 'precaucion' && alerta.tipo === 'humedad' && 'border-info',
                    alerta.nivel === 'precaucion' && alerta.tipo !== 'humedad' && 'border-warning'
                  )}
                >
                  <p className={cn(
                    'text-sm font-medium',
                    alerta.nivel === 'alerta' && 'text-destructive',
                    alerta.nivel === 'precaucion' && alerta.tipo === 'humedad' && 'text-info',
                    alerta.nivel === 'precaucion' && alerta.tipo !== 'humedad' && 'text-warning'
                  )}>
                    {alerta.nivel === 'alerta' ? 'ALERTA ROJA' : 'PRECAUCIÓN'} — {alerta.mensaje} en {alerta.zona}
                  </p>
                  <p className="text-muted-foreground text-xs mt-1">
                    Valor registrado: {alerta.valor}{alerta.tipo === 'calor' ? '°C' : alerta.tipo === 'viento' ? ' km/h' : '%'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
