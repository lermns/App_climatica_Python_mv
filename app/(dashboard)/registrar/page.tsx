'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createRegistro, getRegistros, type Alerta } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Thermometer, Wind, Droplets, AlertTriangle, Info } from 'lucide-react'

const ZONAS = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']

const TODAY = new Date().toISOString().split('T')[0]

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
  const [duplicateWarning, setDuplicateWarning] = useState(false)
  const [pendingSubmit, setPendingSubmit] = useState(false)

  const [zona, setZona] = useState('')
  const [fecha, setFecha] = useState(TODAY)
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

  const resetForm = () => {
    setZona('')
    setFecha(TODAY)
    setTemperatura('')
    setHumedad('')
    setViento('')
    setNotas('')
    setErrors({})
    setDuplicateWarning(false)
    setPendingSubmit(false)
  }

  const submitRegistro = async () => {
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
      resetForm()
    } catch (error) {
      console.error('Error creating registro:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(false)
    setAlertas([])
    setDuplicateWarning(false)

    if (!validateFields()) return
    if (!zona) return

    // Check for duplicate before submitting
    try {
      const existing = await getRegistros({ zona, desde: fecha, hasta: fecha })
      if (existing.length > 0) {
        setDuplicateWarning(true)
        setPendingSubmit(true)
        return
      }
    } catch {
      // If check fails, proceed anyway
    }

    await submitRegistro()
  }

  const handleConfirmOverwrite = async () => {
    setDuplicateWarning(false)
    setPendingSubmit(false)
    await submitRegistro()
  }

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-xl font-light text-foreground mb-6">Registrar Clima</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 max-w-5xl">
        {/* Form */}
        <div className="lg:col-span-3">
          <Card className="bg-card border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-light text-foreground">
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
                    max={TODAY}
                    onChange={(e) => {
                      setFecha(e.target.value)
                      setDuplicateWarning(false)
                    }}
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

              {/* Duplicate Warning */}
              {duplicateWarning && (
                <div className="mt-4 p-4 bg-card border-l-4 border-warning rounded">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-warning text-sm font-medium">Ya existe un registro</p>
                      <p className="text-muted-foreground text-xs mt-1">
                        Ya hay datos registrados para <strong className="text-foreground">{zona}</strong> el <strong className="text-foreground">{new Date(fecha + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>. Si continúas, se sobreescribirán esos datos.
                      </p>
                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          onClick={handleConfirmOverwrite}
                          disabled={isLoading}
                          className="bg-warning/20 text-warning hover:bg-warning/30 border border-warning/40 text-xs"
                        >
                          Sobreescribir
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => { setDuplicateWarning(false); setPendingSubmit(false) }}
                          className="border-foreground/30 text-muted-foreground hover:text-foreground text-xs"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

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

        {/* Info Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Thresholds card */}
          <Card className="bg-card border-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Info className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
                  Umbrales de alerta
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="h-4 w-4 text-warning" />
                    <span className="text-sm text-foreground">Temperatura</span>
                  </div>
                  <div className="space-y-1 pl-6">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Precaución</span>
                      <span className="text-warning">≥ 35°C</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Alerta roja</span>
                      <span className="text-destructive">≥ 40°C</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border" />

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Wind className="h-4 w-4 text-warning" />
                    <span className="text-sm text-foreground">Viento</span>
                  </div>
                  <div className="space-y-1 pl-6">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Precaución</span>
                      <span className="text-warning">≥ 50 km/h</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Alerta roja</span>
                      <span className="text-destructive">≥ 80 km/h</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border" />

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Droplets className="h-4 w-4 text-info" />
                    <span className="text-sm text-foreground">Humedad</span>
                  </div>
                  <div className="space-y-1 pl-6">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Precaución</span>
                      <span className="text-info">≥ 90%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Zones card */}
          <Card className="bg-card border-border">
            <CardContent className="p-5">
              <h3 className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase mb-3">
                Zonas disponibles
              </h3>
              <div className="flex flex-wrap gap-2">
                {ZONAS.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZona(z)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-xs transition-all duration-150 border',
                      zona === z
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:text-foreground'
                    )}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}