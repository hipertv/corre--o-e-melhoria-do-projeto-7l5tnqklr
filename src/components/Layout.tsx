import { useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, useLocation, Link, useNavigate } from 'react-router-dom'
import {
  Home,
  Tv,
  CalendarDays,
  Heart,
  History,
  LogIn,
  UserPlus,
  LogOut,
  User as UserIcon,
  Search,
  Radio,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { GlobalSearch } from './GlobalSearch'
import { BroadcastClock } from './BroadcastClock'
import { MiniPlayerBar } from './MiniPlayerBar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export default function Layout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  // Accessible route changes: scroll to top & focus main
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  const navItems = [
    { to: '/', label: 'Início', icon: Home },
    { to: '/canais', label: 'Canais', icon: Tv },
    { to: '/guia', label: 'Guia de Programação', icon: CalendarDays },
    { to: '/favoritos', label: 'Favoritos', icon: Heart },
    { to: '/historico', label: 'Histórico', icon: History },
  ]

  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100 flex flex-col antialiased selection:bg-cyan-500 selection:text-black">
      {/* Skip to main content accessibility link */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-cyan-500 focus:text-black focus:font-bold focus:px-4 focus:py-2 focus:ring-2 focus:ring-cyan-400"
      >
        Pular para o conteúdo principal
      </a>

      {/* Desktop Sidebar (fixed left, 248px) */}
      <aside
        className="hidden lg:flex fixed top-0 bottom-0 left-0 w-64 bg-zinc-950/90 border-r border-zinc-900/80 backdrop-blur-xl flex-col z-30 overflow-y-auto"
        aria-label="Navegação principal"
      >
        {/* Brand Logo */}
        <div className="p-5 border-b border-zinc-900/80">
          <Link
            to="/"
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg p-1"
          >
            <div className="relative h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-[1px] shadow-lg shadow-cyan-950/50 group-hover:shadow-cyan-500/20 transition-all duration-300">
              <div className="w-full h-full bg-zinc-950 rounded-[11px] flex items-center justify-center">
                <Radio className="h-5 w-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent block">
                WebStream
              </span>
              <span className="text-[10px] font-mono font-bold tracking-widest text-cyan-400 uppercase -mt-1 block">
                2026 PRIME
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-3 space-y-1.5" aria-label="Menu do sistema">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                    isActive
                      ? 'bg-zinc-900/90 text-cyan-400 shadow-sm border border-zinc-800'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active 3px accent bar with glow */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-cyan-400 rounded-r shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                    )}
                    <Icon
                      className={cn(
                        'h-4 w-4 transition-transform group-hover:scale-110',
                        isActive ? 'text-cyan-400' : 'text-zinc-500 group-hover:text-zinc-300',
                      )}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Live Clock broadcast widget */}
        <div className="px-4 py-2">
          <BroadcastClock />
        </div>

        {/* User Area at bottom */}
        <div className="p-4 border-t border-zinc-900/80 bg-zinc-950/40">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-900/80 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                  aria-label="Menu de usuário"
                >
                  <div className="h-9 w-9 rounded-full bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400 font-bold text-sm">
                    {user.name
                      ? user.name.slice(0, 2).toUpperCase()
                      : user.email.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-zinc-100 truncate">
                      {user.name || 'Assinante'}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 bg-zinc-950 border-zinc-800 text-zinc-200"
              >
                <DropdownMenuLabel>
                  <div className="font-medium text-xs text-zinc-400">Logado como</div>
                  <div className="font-semibold text-sm text-zinc-100 truncate">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800" />
                <DropdownMenuItem
                  onClick={() => navigate('/favoritos')}
                  className="cursor-pointer hover:bg-zinc-800"
                >
                  <Heart className="mr-2 h-4 w-4 text-cyan-400" />
                  <span>Meus Favoritos</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate('/historico')}
                  className="cursor-pointer hover:bg-zinc-800"
                >
                  <History className="mr-2 h-4 w-4 text-cyan-400" />
                  <span>Histórico</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-zinc-800" />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-red-400 hover:text-red-300 hover:bg-red-950/30"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="space-y-2">
              <Button
                asChild
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-xl h-9"
              >
                <Link to="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  Entrar
                </Link>
              </Button>
              <div className="text-center">
                <Link
                  to="/login?cadastrar=1"
                  className="text-xs text-zinc-400 hover:text-cyan-400 transition-colors"
                >
                  Criar conta gratuita
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Mobile compact logo */}
          <div className="flex lg:hidden items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center">
                <Radio className="h-4 w-4 text-white" />
              </div>
              <span className="font-extrabold text-sm tracking-tight text-white">WebStream</span>
            </Link>
          </div>

          {/* Desktop Search bar */}
          <div className="hidden sm:block flex-1 max-w-lg">
            <GlobalSearch />
          </div>

          {/* Right Header items */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Mobile Search Button */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="sm:hidden text-zinc-300 hover:text-white"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Abrir busca rápida"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Mobile / Tablet Quick Auth link if not logged in */}
            {!user && (
              <div className="flex lg:hidden items-center gap-2">
                <Button asChild size="sm" variant="outline" className="border-zinc-800 text-xs h-8">
                  <Link to="/login">Entrar</Link>
                </Button>
              </div>
            )}

            {user && (
              <div className="flex lg:hidden items-center gap-2">
                <Button
                  asChild
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60"
                  aria-label="Abrir favoritos"
                >
                  <Link to="/favoritos">
                    <Heart className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic page content with smooth channel flip animation */}
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 sm:pb-16 focus:outline-none motion-safe:animate-fade-in"
        >
          <Outlet />
        </main>
      </div>

      {/* Mini Player Bar (appears when channel is active & outside watch screen) */}
      <MiniPlayerBar />

      {/* Mobile Bottom Navigation Bar (<640px) */}
      <nav
        className="sm:hidden fixed bottom-0 left-0 right-0 h-16 bg-zinc-950/95 border-t border-zinc-900/90 backdrop-blur-xl z-30 px-2 flex items-center justify-around"
        aria-label="Navegação móvel"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-medium transition-colors relative',
                  isActive ? 'text-cyan-400' : 'text-zinc-500 hover:text-zinc-300',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 h-0.5 w-6 bg-cyan-400 rounded-full shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
                  )}
                  <Icon className="h-5 w-5 mb-0.5" />
                  <span>{item.label === 'Guia de Programação' ? 'Guia' : item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Mobile Search Modal Dialog */}
      <Dialog open={mobileSearchOpen} onOpenChange={setMobileSearchOpen}>
        <DialogContent className="sm:max-w-md bg-zinc-950 border-zinc-800 text-zinc-100 p-4 top-24 translate-y-0">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold uppercase tracking-wider text-zinc-400">
              Buscar Canais & Programação
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2">
            <GlobalSearch isMobileModal onSelect={() => setMobileSearchOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
