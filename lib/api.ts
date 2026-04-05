const API_URL = "http://localhost:8000"

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('meteocity_token')
}

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = getToken()
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  }
  
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`
  }
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })
  
  if (response.status === 401) {
    // Token expired or invalid
    localStorage.removeItem('meteocity_token')
    localStorage.removeItem('meteocity_user')
    window.location.href = '/login'
    throw new Error('Sesión expirada')
  }
  
  return response
}

// Types
export interface Registro {
  id: string
  zona: string
  fecha: string
  temperatura: number
  humedad: number
  viento: number
  notas?: string
  estado: 'normal' | 'precaucion' | 'alerta'
  createdAt: string
}

export interface Alerta {
  id: string
  zona: string
  fecha: string
  tipo: 'calor' | 'viento' | 'humedad'
  nivel: 'precaucion' | 'alerta'
  valor: number
  mensaje: string
  leida: boolean
}

export interface Estadisticas {
  tempMedia: number
  tempMax: number
  tempMin: number
  humedadMedia: number
  vientoMax: number
  registros: Registro[]
}

// Demo data generators
function generateDemoRegistros(): Registro[] {
  const zonas = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']
  const registros: Registro[] = []
  
  for (let i = 0; i < 50; i++) {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() - Math.floor(Math.random() * 30))
    
    const temperatura = Math.round((Math.random() * 35 + 10) * 10) / 10
    const humedad = Math.round(Math.random() * 60 + 30)
    const viento = Math.round(Math.random() * 60)
    
    let estado: Registro['estado'] = 'normal'
    if (temperatura >= 40 || viento >= 80) estado = 'alerta'
    else if (temperatura >= 35 || viento >= 50 || humedad >= 90) estado = 'precaucion'
    
    registros.push({
      id: `reg-${i}`,
      zona: zonas[Math.floor(Math.random() * zonas.length)],
      fecha: fecha.toISOString().split('T')[0],
      temperatura,
      humedad,
      viento,
      estado,
      createdAt: fecha.toISOString()
    })
  }
  
  return registros.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

function generateDemoAlertas(): Alerta[] {
  const zonas = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste']
  const alertas: Alerta[] = []
  
  const tipos: Array<{ tipo: Alerta['tipo']; nivel: Alerta['nivel']; mensaje: string; valor: number }> = [
    { tipo: 'calor', nivel: 'alerta', mensaje: 'Calor extremo', valor: 42 },
    { tipo: 'calor', nivel: 'precaucion', mensaje: 'Calor elevado', valor: 36 },
    { tipo: 'viento', nivel: 'alerta', mensaje: 'Viento peligroso', valor: 85 },
    { tipo: 'viento', nivel: 'precaucion', mensaje: 'Viento fuerte', valor: 55 },
    { tipo: 'humedad', nivel: 'precaucion', mensaje: 'Humedad muy alta', valor: 92 },
  ]
  
  for (let i = 0; i < 15; i++) {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() - Math.floor(Math.random() * 14))
    const tipoData = tipos[Math.floor(Math.random() * tipos.length)]
    
    alertas.push({
      id: `alert-${i}`,
      zona: zonas[Math.floor(Math.random() * zonas.length)],
      fecha: fecha.toISOString().split('T')[0],
      ...tipoData,
      leida: Math.random() > 0.5
    })
  }
  
  return alertas.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

let demoRegistros = generateDemoRegistros()
let demoAlertas = generateDemoAlertas()

// API functions
export async function getRegistros(params?: { zona?: string; desde?: string; hasta?: string }): Promise<Registro[]> {
  try {
    const searchParams = new URLSearchParams()
    if (params?.zona) searchParams.set('zona', params.zona)
    if (params?.desde) searchParams.set('desde', params.desde)
    if (params?.hasta) searchParams.set('hasta', params.hasta)
    
    const response = await fetchWithAuth(`/api/registros?${searchParams}`)
    if (response.ok) {
      return response.json()
    }
  } catch {
    // Use demo data
  }
  
  let filtered = [...demoRegistros]
  if (params?.zona) {
    filtered = filtered.filter(r => r.zona === params.zona)
  }
  if (params?.desde) {
    filtered = filtered.filter(r => r.fecha >= params.desde!)
  }
  if (params?.hasta) {
    filtered = filtered.filter(r => r.fecha <= params.hasta!)
  }
  
  return filtered
}

export async function getHistorial(page: number = 1, limit: number = 20): Promise<{ registros: Registro[]; total: number }> {
  try {
    const response = await fetchWithAuth(`/api/registros/historial?page=${page}&limit=${limit}`)
    if (response.ok) {
      return response.json()
    }
  } catch {
    // Use demo data
  }
  
  const start = (page - 1) * limit
  const end = start + limit
  
  return {
    registros: demoRegistros.slice(start, end),
    total: demoRegistros.length
  }
}

export async function createRegistro(data: Omit<Registro, 'id' | 'estado' | 'createdAt'>): Promise<{ registro: Registro; alertas: Alerta[] }> {
  try {
    const response = await fetchWithAuth('/api/registros', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    if (response.ok) {
      return response.json()
    }
  } catch {
    // Use demo data
  }
  
  let estado: Registro['estado'] = 'normal'
  const alertas: Alerta[] = []
  const fecha = data.fecha
  
  if (data.temperatura >= 40) {
    estado = 'alerta'
    alertas.push({
      id: `alert-${Date.now()}-1`,
      zona: data.zona,
      fecha,
      tipo: 'calor',
      nivel: 'alerta',
      valor: data.temperatura,
      mensaje: 'Calor extremo',
      leida: false
    })
  } else if (data.temperatura >= 35) {
    estado = 'precaucion'
    alertas.push({
      id: `alert-${Date.now()}-2`,
      zona: data.zona,
      fecha,
      tipo: 'calor',
      nivel: 'precaucion',
      valor: data.temperatura,
      mensaje: 'Calor elevado',
      leida: false
    })
  }
  
  if (data.viento >= 80) {
    estado = 'alerta'
    alertas.push({
      id: `alert-${Date.now()}-3`,
      zona: data.zona,
      fecha,
      tipo: 'viento',
      nivel: 'alerta',
      valor: data.viento,
      mensaje: 'Viento peligroso',
      leida: false
    })
  } else if (data.viento >= 50) {
    if (estado !== 'alerta') estado = 'precaucion'
    alertas.push({
      id: `alert-${Date.now()}-4`,
      zona: data.zona,
      fecha,
      tipo: 'viento',
      nivel: 'precaucion',
      valor: data.viento,
      mensaje: 'Viento fuerte',
      leida: false
    })
  }
  
  if (data.humedad >= 90) {
    if (estado !== 'alerta') estado = 'precaucion'
    alertas.push({
      id: `alert-${Date.now()}-5`,
      zona: data.zona,
      fecha,
      tipo: 'humedad',
      nivel: 'precaucion',
      valor: data.humedad,
      mensaje: 'Humedad muy alta',
      leida: false
    })
  }
  
  const registro: Registro = {
    id: `reg-${Date.now()}`,
    ...data,
    estado,
    createdAt: new Date().toISOString()
  }
  
  demoRegistros = [registro, ...demoRegistros]
  demoAlertas = [...alertas, ...demoAlertas]
  
  return { registro, alertas }
}

export async function getAlertas(params?: { zona?: string; tipo?: string; desde?: string; hasta?: string }): Promise<Alerta[]> {
  try {
    const searchParams = new URLSearchParams()
    if (params?.zona) searchParams.set('zona', params.zona)
    if (params?.tipo) searchParams.set('tipo', params.tipo)
    if (params?.desde) searchParams.set('desde', params.desde)
    if (params?.hasta) searchParams.set('hasta', params.hasta)
    
    const response = await fetchWithAuth(`/api/alertas?${searchParams}`)
    if (response.ok) {
      return response.json()
    }
  } catch {
    // Use demo data
  }
  
  let filtered = [...demoAlertas]
  if (params?.zona) {
    filtered = filtered.filter(a => a.zona === params.zona)
  }
  if (params?.tipo) {
    filtered = filtered.filter(a => a.tipo === params.tipo)
  }
  if (params?.desde) {
    filtered = filtered.filter(a => a.fecha >= params.desde!)
  }
  if (params?.hasta) {
    filtered = filtered.filter(a => a.fecha <= params.hasta!)
  }
  
  return filtered
}

export async function getEstadisticas(zona: string, periodo: 'hoy' | 'semana' | 'mes'): Promise<Estadisticas> {
  try {
    const response = await fetchWithAuth(`/api/estadisticas?zona=${zona}&periodo=${periodo}`)
    if (response.ok) {
      return response.json()
    }
  } catch {
    // Use demo data
  }
  
  const now = new Date()
  let desde = new Date()
  
  if (periodo === 'hoy') {
    desde.setHours(0, 0, 0, 0)
  } else if (periodo === 'semana') {
    desde.setDate(now.getDate() - 7)
  } else {
    desde.setMonth(now.getMonth() - 1)
  }
  
  const desdeStr = desde.toISOString().split('T')[0]
  const filtered = demoRegistros.filter(r => r.zona === zona && r.fecha >= desdeStr)
  
  if (filtered.length === 0) {
    return {
      tempMedia: 0,
      tempMax: 0,
      tempMin: 0,
      humedadMedia: 0,
      vientoMax: 0,
      registros: []
    }
  }
  
  const temps = filtered.map(r => r.temperatura)
  const humedades = filtered.map(r => r.humedad)
  const vientos = filtered.map(r => r.viento)
  
  return {
    tempMedia: Math.round(temps.reduce((a, b) => a + b, 0) / temps.length * 10) / 10,
    tempMax: Math.max(...temps),
    tempMin: Math.min(...temps),
    humedadMedia: Math.round(humedades.reduce((a, b) => a + b, 0) / humedades.length),
    vientoMax: Math.max(...vientos),
    registros: filtered
  }
}

export async function getDashboardStats(): Promise<{
  zonasActivas: number
  alertasHoy: number
  registrosSemana: number
  tempMedia: number
  ultimosRegistros: Registro[]
  zonasEstado: Array<{ zona: string; estado: 'normal' | 'precaucion' | 'alerta' }>
  tempSemana: Array<{ fecha: string; temp: number }>
}> {
  try {
    const response = await fetchWithAuth('/api/dashboard')
    if (response.ok) {
      return response.json()
    }
  } catch {
    // Use demo data
  }
  
  const zonas = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Parque Histórico', 'Huerto Urbano']
  const hoy = new Date().toISOString().split('T')[0]
  const semanaAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  
  const alertasHoy = demoAlertas.filter(a => a.fecha === hoy).length
  const registrosSemana = demoRegistros.filter(r => r.fecha >= semanaAtras).length
  
  const temps = demoRegistros.slice(0, 20).map(r => r.temperatura)
  const tempMedia = temps.length > 0 ? Math.round(temps.reduce((a, b) => a + b, 0) / temps.length * 10) / 10 : 0
  
  const zonasEstado = zonas.map(zona => {
    const ultimoRegistro = demoRegistros.find(r => r.zona === zona)
    return {
      zona,
      estado: ultimoRegistro?.estado || 'normal' as const
    }
  })
  
  // Generate weekly temperature data
  const tempSemana: Array<{ fecha: string; temp: number }> = []
  for (let i = 6; i >= 0; i--) {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() - i)
    const fechaStr = fecha.toISOString().split('T')[0]
    const registrosDia = demoRegistros.filter(r => r.fecha === fechaStr)
    const temp = registrosDia.length > 0
      ? Math.round(registrosDia.reduce((a, b) => a + b.temperatura, 0) / registrosDia.length * 10) / 10
      : Math.round((Math.random() * 10 + 20) * 10) / 10
    tempSemana.push({ fecha: fechaStr, temp })
  }
  
  return {
    zonasActivas: zonas.length,
    alertasHoy,
    registrosSemana,
    tempMedia,
    ultimosRegistros: demoRegistros.slice(0, 10),
    zonasEstado,
    tempSemana
  }
}

export function getUnreadAlertCount(): number {
  return demoAlertas.filter(a => !a.leida).length
}
