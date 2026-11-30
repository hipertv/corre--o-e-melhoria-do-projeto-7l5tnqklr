import { Play, Pause, X, Radio } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { usePlayer } from '@/context/PlayerContext'
import { Button } from '@/components/ui/button'

export function MiniPlayerBar() {
  const { activeChannel, isPlaying, togglePlay, closeMiniPlayer } = usePlayer()
  const navigate = useNavigate()
  const location = useLocation()

  if (!activeChannel) return null

  // If we are already on the full watch screen of this channel, hide mini-player
  const isWatchPage = location.pathname.startsWith('/assistir/')
  if (isWatchPage) return null

  const handleBarClick = (e: React.MouseEvent) => {
    // Prevent navigating if clicked play/pause or close
    const target = e.target as HTMLElement
    if (target.closest('button')) return
    navigate(`/assistir/${activeChannel.slug}`)
  }

  return (
    <div
      onClick={handleBarClick}
      className="fixed bottom-16 sm:bottom-4 left-4 right-4 sm:left-68 sm:right-6 z-40 bg-zinc-950/95 border border-cyan-500/30 rounded-2xl p-2.5 sm:px-4 sm:py-3 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 cursor-pointer group hover:border-cyan-500/60 transition-all duration-200"
      role="region"
      aria-label="Controle de reprodução em segundo plano"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0 flex items-center justify-center">
          {activeChannel.logo ? (
            <img
              src={activeChannel.logo}
              alt=""
              className="w-full h-full object-cover"
              width={44}
              height={44}
            />
          ) : (
            <span className="text-xs font-black text-cyan-400">{activeChannel.number}</span>
          )}
          {activeChannel.is_live && (
            <div className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-cyan-400">
              CH {activeChannel.number}
            </span>
            <span className="text-sm font-bold text-zinc-100 truncate group-hover:text-cyan-300">
              {activeChannel.name}
            </span>
          </div>
          {activeChannel.current_program && (
            <p className="text-xs text-zinc-400 truncate">{activeChannel.current_program}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        {/* Equalizer animation when playing live */}
        {isPlaying && (
          <div className="hidden sm:flex items-end gap-1 h-5 px-2" aria-hidden="true">
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3" />
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.8s_ease-in-out_infinite_0.2s] h-5" />
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.7s_ease-in-out_infinite_0.4s] h-4" />
            <span className="w-1 bg-cyan-400 rounded-full animate-[pulse_0.5s_ease-in-out_infinite_0.1s] h-2" />
          </div>
        )}

        {activeChannel.is_live && (
          <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-950/80 text-red-400 border border-red-800/60">
            <Radio className="h-2.5 w-2.5" />
            No Ar
          </span>
        )}

        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation()
            togglePlay()
          }}
          className="h-9 w-9 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white border-0 shadow-md"
          aria-label={isPlaying ? 'Pausar áudio' : 'Reproduzir áudio'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation()
            closeMiniPlayer()
          }}
          className="h-8 w-8 rounded-full text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
          aria-label="Fechar reprodutor em segundo plano"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
