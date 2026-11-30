import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Radio, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function Login() {
  const [searchParams] = useSearchParams()
  const isRegisterParam = searchParams.get('cadastrar') === '1'
  const [isRegistering, setIsRegistering] = useState(isRegisterParam)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { user, login, register } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = isRegistering ? 'Criar Conta | WebStream 2026' : 'Entrar | WebStream 2026'
  }, [isRegistering])

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    if (password.length < 8) {
      toast.error('A senha deve ter no mínimo 8 caracteres')
      return
    }

    setIsSubmitting(true)

    if (isRegistering) {
      const res = await register(email, password, name || email.split('@')[0])
      setIsSubmitting(false)
      if (res.success) {
        toast.success('Conta criada com sucesso! Seja bem-vindo ao WebStream 2026.')
        navigate('/')
      } else {
        toast.error(res.error || 'Não foi possível cadastrar.')
      }
    } else {
      const res = await login(email, password)
      setIsSubmitting(false)
      if (res.success) {
        toast.success('Login efetuado com sucesso!')
        navigate('/')
      } else {
        toast.error('E-mail ou senha incorretos.')
      }
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-zinc-950 relative overflow-hidden">
      {/* Background broadcast ambiance glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <main className="w-full max-w-md relative z-10" id="main">
        <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800/90 shadow-2xl backdrop-blur-xl p-6 sm:p-8 space-y-6">
          {/* Header branding */}
          <div className="text-center space-y-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-xl p-1"
            >
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-950/60">
                <Radio className="h-5 w-5 text-white" />
              </div>
              <div className="text-left">
                <span className="font-extrabold text-lg text-white block">WebStream</span>
                <span className="text-[10px] font-mono font-bold tracking-widest text-cyan-400 uppercase -mt-1 block">
                  2026 PRIME
                </span>
              </div>
            </Link>
            <h1 className="text-xl sm:text-2xl font-black text-white pt-2">
              {isRegistering ? 'Criar sua conta' : 'Acesse sua conta'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">
              {isRegistering
                ? 'Tenha acesso a favoritos personalizados e sincronização do histórico'
                : 'Entre com suas credenciais para continuar assistindo'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isRegistering && (
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-zinc-300">
                  Nome Completo
                </Label>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Carlos Oliveira"
                  className="bg-zinc-950/90 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-xl h-10"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-zinc-300">
                E-mail <span className="text-red-400">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@exemplo.com"
                required
                className="bg-zinc-950/90 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-xl h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold text-zinc-300">
                Senha <span className="text-red-400">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  required
                  className="bg-zinc-950/90 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 rounded-xl h-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors p-1"
                  aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold shadow-lg shadow-cyan-950/50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isRegistering ? 'Criando conta…' : 'Autenticando…'}
                </>
              ) : (
                <>
                  {isRegistering ? 'Cadastrar e Acessar' : 'Entrar no Sistema'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Toggle between Login and Register */}
          <div className="text-center pt-2 border-t border-zinc-800/80">
            {isRegistering ? (
              <p className="text-xs text-zinc-400">
                Já tem uma conta registrada?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="text-cyan-400 font-bold hover:underline ml-1"
                >
                  Fazer login
                </button>
              </p>
            ) : (
              <p className="text-xs text-zinc-400">
                Ainda não possui uma conta?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="text-cyan-400 font-bold hover:underline ml-1"
                >
                  Criar conta grátis
                </button>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
