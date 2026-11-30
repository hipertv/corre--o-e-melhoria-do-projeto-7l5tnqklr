import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { History, Play, Trash2, Clock, Calendar, Tv } from 'lucide-react'
import { getWatchHistory, clearWatchHistory } from '@/services/tv'
import type { WatchHistory as IWatchHistory } from '@/types/tv'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

export default function Historico() {
  const [history, setHistory] = useState<IWatchHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [isClearing, setIsClearing] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Histórico de Visualizações | WebStream 2026'
  }, [])

  const loadHistory = async () => {
    if (!user?.id) return
    setLoading(true)
    const data = await getWatchHistory(user.id)
    setHistory(data)
    setLoading(false)
  }

  useEffect(() => {
    loadHistory()
  }, [user?.id])

  const handleClearHistory = async () => {
    if (!user?.id) return
    if (!window.confirm('Tem certeza de que deseja limpar todo o histórico de visualizações?'))
      return

    setIsClearing(true)
    const ok = await clearWatchHistory(user.id)
    setIsClearing(false)
    if (ok) {
      setHistory([])
      toast.success('Histórico de visualizações apagado!')
    } else {
      toast.error('Não foi possível limpar o histórico.')
    }
  }

  // Format date helper in pt-BR
  const formatLastWatched = (isoDate?: string) => {
    if (!isoDate) return 'Recentemente'
    try {
      const d = new Date(isoDate)
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(d)
    } catch {
      return isoDate
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <History className="h-7 w-7 text-cyan-400" />
              Diário & Histórico de Visualizações
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800/80 text-cyan-300 font-bold text-xs">
              {history.length} {history.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Registro detalhado das transmissões que você assistiu, permitindo continuar de onde
            parou.
          </p>
        </div>

        {history.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearHistory}
            disabled={isClearing}
            className="border-red-900/60 text-red-400 hover:bg-red-950/40 hover:text-red-300 rounded-xl text-xs self-start sm:self-auto"
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Limpar Histórico
          </Button>
        )}
      </div>

      {/* List of Watch History items */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : history.length > 0 ? (
        <div className="space-y-3">
          {history.map((item) => {
            const ch = item.expand?.channel_id
            if (!ch) return null
            const cat = ch.expand?.category_id

            return (
              <div
                key={item.id}
                className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-zinc-700/80 transition-all duration-200"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-950 flex-shrink-0 border border-zinc-800 flex items-center justify-center">
                    {ch.logo ? (
                      <img
                        src={ch.logo}
                        alt=""
                        className="w-full h-full object-cover"
                        width={48}
                        height={48}
                      />
                    ) : (
                      <span className="text-sm font-black text-cyan-400">{ch.number}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.2 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-mono font-bold text-cyan-400">
                        CH {ch.number}
                      </span>
                      <h2 className="text-base font-bold text-white truncate">{ch.name}</h2>
                      {ch.resolution && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                          {ch.resolution}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-zinc-400">
                      {ch.current_program && (
                        <span className="text-zinc-300 font-medium">
                          Programa: {ch.current_program}
                        </span>
                      )}
                      {cat && (
                        <span style={{ color: cat.color || '#38BDF8' }} className="font-semibold">
                          • {cat.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-zinc-500">
                        <Clock className="h-3 w-3" />
                        {item.duration_minutes || 5} min de reprodução
                      </span>
                      <span className="flex items-center gap-1 text-zinc-500">
                        <Calendar className="h-3 w-3" />
                        Visto em: {formatLastWatched(item.last_watched || item.created)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                  <Button
                    asChild
                    className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-xs h-9 px-4 shadow-sm"
                  >
                    <Link to={`/assistir/${ch.slug}`}>
                      <Play className="mr-1.5 h-3.5 w-3.5 fill-white" />
                      Continuar Assistindo
                    </Link>
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800/60 rounded-3xl p-8 space-y-4 max-w-lg mx-auto">
          <div className="h-16 w-16 rounded-full bg-cyan-950/40 border border-cyan-800/60 flex items-center justify-center mx-auto text-cyan-400">
            <History className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-zinc-200">Nenhum canal assistido ainda</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Assim que você começar a assistir aos canais, o diário registrará o tempo de
              reprodução para você retomar facilmente.
            </p>
          </div>
          <Button asChild className="bg-cyan-600 hover:bg-cyan-500 rounded-xl">
            <Link to="/canais">
              <Tv className="mr-2 h-4 w-4" />
              Começar a Assistir
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
