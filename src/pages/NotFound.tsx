/* 404 Page - Displays when a user attempts to access a non-existent route - translate to the language of the user */
import { useLocation } from 'react-router-dom'
import { useEffect } from 'react'

const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname)
  }, [location.pathname])

  return (
    <main className="min-h-dvh flex items-center justify-center bg-zinc-950 p-4 text-center">
      <div className="space-y-4 max-w-md p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800">
        <div className="text-6xl font-black text-cyan-400">404</div>
        <h1 className="text-2xl font-bold text-white">Canal ou Página Não Encontrada</h1>
        <p className="text-sm text-zinc-400">
          O endereço acessado não existe ou o canal foi remanejado para outra frequência.
        </p>
        <div className="pt-2">
          <a
            href="/"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-colors"
          >
            Voltar para o Início
          </a>
        </div>
      </div>
    </main>
  )
}

export default NotFound
