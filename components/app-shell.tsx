'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, 
  CloudRain, 
  MapPin, 
  BarChart3, 
  AlertTriangle, 
  History, 
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'
import { getUnreadAlertCount } from '@/lib/api'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const navItems = [
  { href: '/dashboard', label: 'Inicio', icon: Home },
  { href: '/registrar', label: 'Registrar Clima', icon: CloudRain },
  { href: '/consultar', label: 'Consultar Zona', icon: MapPin },
  { href: '/estadisticas', label: 'Estadísticas', icon: BarChart3 },
  { href: '/alertas', label: 'Alertas', icon: AlertTriangle, showBadge: true },
  { href: '/historial', label: 'Historial', icon: History },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [unreadAlerts, setUnreadAlerts] = useState(0)

  useEffect(() => {
    setUnreadAlerts(getUnreadAlertCount())
  }, [pathname])

  const initials = user?.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U'

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-sidebar border-r border-sidebar-border fixed inset-y-0 left-0 z-30">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <MeteoLogo className="h-8 w-8 text-foreground" />
            <span className="text-foreground font-light text-xl tracking-wide">Smart  City</span>
          </Link>
        </div>
        
        <nav className="flex-1 px-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-normal transition-all duration-150',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground border-l-[3px] border-primary -ml-px'
                        : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.showBadge && unreadAlerts > 0 && (
                      <span className="ml-auto bg-destructive text-destructive-foreground text-[10px] font-medium px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                        {unreadAlerts}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 bg-muted">
              <AvatarFallback className="bg-muted text-foreground text-sm">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.role}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={logout}
              className="text-muted-foreground hover:text-foreground"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 inset-x-0 h-14 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4 z-30">
        <Link href="/dashboard" className="flex items-center gap-2">
          <MeteoLogo className="h-6 w-6 text-foreground" />
          <span className="text-foreground font-light text-lg">Smart City</span>
        </Link>
        
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8 bg-muted">
            <AvatarFallback className="bg-muted text-foreground text-xs">{initials}</AvatarFallback>
          </Avatar>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu */}
      <div className={cn(
        'lg:hidden fixed top-14 right-0 w-64 h-[calc(100vh-3.5rem)] bg-sidebar border-l border-sidebar-border z-50 transition-transform duration-150',
        mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
      )}>
        <nav className="p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground border-l-[3px] border-primary -ml-px'
                        : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.showBadge && unreadAlerts > 0 && (
                      <span className="ml-auto bg-destructive text-destructive-foreground text-[10px] font-medium px-1.5 py-0.5 rounded-full">
                        {unreadAlerts}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
            onClick={() => {
              setMobileMenuOpen(false)
              logout()
            }}
          >
            <LogOut className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </Button>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-sidebar border-t border-sidebar-border flex items-center justify-around px-2 z-30">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-150 relative',
                isActive
                  ? 'text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px]">{item.label.split(' ')[0]}</span>
              {item.showBadge && unreadAlerts > 0 && (
                <span className="absolute -top-0.5 right-1 bg-destructive text-destructive-foreground text-[9px] font-medium px-1 py-0.5 rounded-full min-w-[14px] text-center">
                  {unreadAlerts}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Main Content */}
      <main className="flex-1 lg:ml-60">
        <div className="pt-14 lg:pt-0 pb-20 lg:pb-0 min-h-screen">
          {children}
        </div>
      </main>
    </div>
  )
}

function MeteoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M8 20C8 16.6863 10.6863 14 14 14C14.3407 14 14.6748 14.0284 15 14.0833C15.9129 11.1875 18.6863 9 22 9C26.4183 9 30 12.5817 30 17C30 21.4183 26.4183 25 22 25H10C6.68629 25 4 22.3137 4 19C4 16.1266 5.8 13.5 8.5 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M2 28H6M8 28H16M18 28H22M24 28H30"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
