# 🌤️ Smart City — Sistema de Monitoreo Climático Urbano

Dashboard profesional para el registro, consulta y análisis de datos meteorológicos en entornos urbanos. Desarrollado para el **Departamento de Resiliencia Urbana**, permite a técnicos y supervisores gestionar lecturas climáticas por zonas, visualizar tendencias y recibir alertas automáticas ante condiciones adversas.

---

## Stack Tecnológico

**Frontend**
- [Next.js 16](https://nextjs.org/) (App Router) con Turbopack
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- [Recharts](https://recharts.org/) — gráficos de línea y barras
- [Lucide React](https://lucide.dev/) — iconografía

**Backend (en proceso)**
- [FastAPI](https://fastapi.tiangolo.com/) (Python)
- Autenticación JWT
- Base de datos relacional (PostgreSQL - Supaabse)

> El frontend incluye un modo **demo** completo que genera datos ficticios cuando no hay backend configurado, permitiendo trabajar el frontend de forma totalmente independiente.

---

## Arquitectura

```
┌────────────────────────────────────────────────┐
│              Next.js Frontend                  │
│                                                │
│  ┌──────────┐   ┌──────────────────────────┐   │
│  │  Auth    │   │      Dashboard Pages     │   │
│  │ Context  │   │ /dashboard  /registrar   │   │
│  │  (JWT)   │   │ /consultar  /alertas     │   │
│  └──────────┘   │ /estadisticas /historial │   │
│                 └──────────────────────────┘   │
│                              │                 │
│                         lib/api.ts             │
│                    (fetch + demo fallback)     │
└──────────────────────┬─────────────────────────┘
                       │ NEXT_PUBLIC_API_URL
                       ▼
           ┌────────────────────────┐
           │    FastAPI Backend     │
           │  /api/auth             │
           │  /api/registros        │
           │  /api/alertas          │
           │  /api/estadisticas     │
           │  /api/dashboard        │
           └────────────────────────┘
```

La capa `lib/api.ts` actúa como adaptador: si `NEXT_PUBLIC_API_URL` no está definida, todas las llamadas caen inmediatamente al **demo data** sin intentar ninguna conexión de red, eliminando cualquier latencia.

---

## Estructura del Proyecto

```
/
├── app/
│   ├── (dashboard)/              # Rutas protegidas (requieren login)
│   │   ├── layout.tsx            # Layout con AuthProvider + AppShell
│   │   ├── dashboard/page.tsx    # Página de inicio con KPIs
│   │   ├── registrar/page.tsx    # Formulario de nuevo registro
│   │   ├── consultar/page.tsx    # Búsqueda y filtrado por zona
│   │   ├── estadisticas/page.tsx # Gráficos y medias por zona/período
│   │   ├── alertas/page.tsx      # Listado de alertas paginado
│   │   └── historial/page.tsx    # Historial completo con paginación
│   ├── login/page.tsx            # Login y registro de usuario
│   ├── layout.tsx                # Root layout (fuentes, metadata)
│   └── globals.css               # Tema dark + variables CSS
│
├── components/
│   ├── app-shell.tsx             # Sidebar desktop + nav móvil
│   └── ui/                       # Componentes shadcn/ui
│
├── lib/
│   ├── api.ts                    # Capa de acceso a datos (fetch + demo)
│   ├── auth-context.tsx          # Context de autenticación JWT
│   └── utils.ts                  # cn() helper
│
└── hooks/
    ├── use-mobile.ts
    └── use-toast.ts
```

---

## Funcionalidades

| Sección | Descripción |
|---|---|
| **Inicio** | KPIs globales (zonas activas, alertas hoy, registros semana) + estado por zona + últimos registros |
| **Registrar Clima** | Formulario con validación de rangos, bloqueo de fechas futuras y aviso de duplicados |
| **Consultar Zona** | Filtrado por zona + rango de fechas |
| **Estadísticas** | Medias de temperatura, humedad y viento + 3 gráficos (línea + barras) por zona y período |
| **Alertas** | Listado paginado (6/página) con filtros y codificación visual por nivel (precaución / alerta) |
| **Historial** | Tabla completa con búsqueda y paginación de 20 registros por página |

**Umbrales de alerta automáticos:**
- Temperatura ≥ 35 °C → Precaución / ≥ 40 °C → Alerta roja
- Viento ≥ 50 km/h → Precaución / ≥ 80 km/h → Alerta roja
- Humedad ≥ 90 % → Precaución

---

## Puesta en Marcha Local

### Requisitos
- Node.js ≥ 20.9
- npm

### Instalación

```bash
# Clona el repositorio
git clone git@github.com:lermns/App_climatica_Python_mv.git
cd App_climatica_Python_mv

# Instala dependencias
npm install o npm i
```

### Desarrollo (modo demo, sin backend)

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Entra con cualquier email y contraseña — en modo demo se crea un usuario ficticio automáticamente.

### Con Backend FastAPI

Crea un archivo `.env.local` en la raíz:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Arranca el backend FastAPI por separado y después:

```bash
npm run dev
```

### Build de Producción

```bash
npm run build
npm run start
```

### Deploy en Vercel

1. Conecta el repositorio en [vercel.com](https://vercel.com)
2. Añade la variable de entorno `NEXT_PUBLIC_API_URL` en **Settings → Environment Variables** apuntando a tu API desplegada
3. Haz push a `main` — Vercel desplegará automáticamente

---

## API Esperada (FastAPI)

El frontend espera los siguientes endpoints:

```
POST   /api/auth/login
POST   /api/auth/register

GET    /api/registros?zona=&desde=&hasta=
POST   /api/registros
GET    /api/registros/historial?page=&limit=

GET    /api/alertas?zona=&tipo=&desde=&hasta=
GET    /api/estadisticas?zona=&periodo=
GET    /api/dashboard
```

Todos los endpoints protegidos esperan el header:
```
Authorization: Bearer <token>
```

---

## Variables de Entorno

| Variable | Descripción | Obligatoria |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base del backend FastAPI | No (modo demo si ausente) |

---

## Roles de Usuario

| Rol | Descripción |
|---|---|
| `Técnico de Zona` | Puede registrar y consultar datos |

---

## Licencia

Proyecto académico — Curso de Machine Learning. Uso educativo.
