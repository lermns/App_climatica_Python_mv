'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, AuthProvider } from '@/lib/auth-context'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

function LoginPageContent() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Login form
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  
  // Register form
  const [registerName, setRegisterName] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('')
  const [registerRole, setRegisterRole] = useState<'Técnico de Zona' | 'Supervisor'>('Técnico de Zona')
  
  const { login, register, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.push('/dashboard')
    }
  }, [user, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    const result = await login(loginEmail, loginPassword)
    
    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Error al iniciar sesión')
    }
    
    setIsLoading(false)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (registerPassword !== registerConfirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    
    if (registerPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    
    setIsLoading(true)
    
    const result = await register({
      name: registerName,
      email: registerEmail,
      password: registerPassword,
      role: registerRole
    })
    
    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Error al registrar')
    }
    
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-xl p-8">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <MeteoLogo className="h-12 w-12 text-foreground" />
            </div>
            <h1 className="text-2xl font-light text-foreground tracking-wide">MeteoCity</h1>
            <p className="text-sm text-muted-foreground mt-1">Sistema de Monitoreo Climático Urbano</p>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-6 mb-6 border-b border-border">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setError('') }}
              className={cn(
                'pb-3 text-sm font-normal transition-colors duration-150 border-b-2 -mb-px',
                activeTab === 'login'
                  ? 'text-foreground border-foreground'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              )}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setError('') }}
              className={cn(
                'pb-3 text-sm font-normal transition-colors duration-150 border-b-2 -mb-px',
                activeTab === 'register'
                  ? 'text-foreground border-foreground'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              )}
            >
              Registrarse
            </button>
          </div>
          
          {/* Error Message */}
          {error && (
            <div className="mb-4 text-sm text-destructive">
              {error}
            </div>
          )}
          
          {/* Login Form */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-sm text-muted-foreground">
                  Correo electrónico
                </Label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                  className="bg-muted border-border text-foreground placeholder:text-text-muted focus:border-ring focus:ring-1 focus:ring-ring"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm text-muted-foreground">
                  Contraseña
                </Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-muted border-border text-foreground placeholder:text-text-muted focus:border-ring focus:ring-1 focus:ring-ring"
                />
              </div>
              
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary text-primary-foreground hover:bg-[#3a5070] transition-colors duration-150"
              >
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Button>
              
              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
                >
                  Olvidé mi contraseña
                </button>
              </div>
            </form>
          )}
          
          {/* Register Form */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-name" className="text-sm text-muted-foreground">
                  Nombre completo
                </Label>
                <Input
                  id="register-name"
                  type="text"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  placeholder="Juan Pérez"
                  required
                  className="bg-muted border-border text-foreground placeholder:text-text-muted focus:border-ring focus:ring-1 focus:ring-ring"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="register-email" className="text-sm text-muted-foreground">
                  Correo electrónico
                </Label>
                <Input
                  id="register-email"
                  type="email"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                  className="bg-muted border-border text-foreground placeholder:text-text-muted focus:border-ring focus:ring-1 focus:ring-ring"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="register-password" className="text-sm text-muted-foreground">
                  Contraseña
                </Label>
                <Input
                  id="register-password"
                  type="password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-muted border-border text-foreground placeholder:text-text-muted focus:border-ring focus:ring-1 focus:ring-ring"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="register-confirm" className="text-sm text-muted-foreground">
                  Confirmar contraseña
                </Label>
                <Input
                  id="register-confirm"
                  type="password"
                  value={registerConfirmPassword}
                  onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-muted border-border text-foreground placeholder:text-text-muted focus:border-ring focus:ring-1 focus:ring-ring"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="register-role" className="text-sm text-muted-foreground">
                  Rol
                </Label>
                <Select value={registerRole} onValueChange={(v) => setRegisterRole(v as typeof registerRole)}>
                  <SelectTrigger className="bg-muted border-border text-foreground w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Técnico de Zona">Técnico de Zona</SelectItem>
                    <SelectItem value="Supervisor">Supervisor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary text-primary-foreground hover:bg-[#3a5070] transition-colors duration-150"
              >
                {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
              </Button>
            </form>
          )}
        </div>
      </div>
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

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginPageContent />
    </AuthProvider>
  )
}
