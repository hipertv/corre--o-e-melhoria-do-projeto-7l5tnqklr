import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Radio,
  Heart,
  Share2,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  Info,
  Clock,
  Tv,
} from 'lucide-react'
import {
  getChannelBySlug,
  getChannels,
  getProgramsForChannel,
  getFavorites,
  addFavorite,
  removeFavorite,
} from '@/services/tv'
import type { Channel, Program, Favorite } from '@/types/tv'
import { useAuth } from '@/context/AuthContext'
import { usePlayer } from '@/context/PlayerContext'
import { VideoPlayer } from '@/components/VideoPlayer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function Assistir() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { playChannel, useBackupStream, setUseBackupStream } = usePlayer()

  const [channel, setChannel] = useState<Channel | null>(null)
  const [allChannels, setAllChannels] = useState<Channel[]>([])
  const [programs, setPrograms] = useState<Program[]>([])
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (!slug) return
      setLoading(true)
      const ch = await getChannelBySlug(slug)
      if (!ch) {
        setLoading(false)
        return
      }

      setChannel(ch)
      document.title = `${ch.name} Ao Vivo | WebStream 2026`
      playChannel(ch)

      const [chs, progs] = await Promise.all([getChannels(), getProgramsForChannel(ch.id)])
      setAllChannels(chs)
      setPrograms(progs)

      if (user?.id) {
        const favs = await getFavorites(user.id)
        setFavorites(favs)
      }

      setLoading(false)
    }

    load()
  }, [slug, user?.id])

  const isFav = channel ? favorites.some((f) => f.channel_id === channel.id) : false
  const favRecord = channel ? favorites.find((f) => f.channel_id === channel.id) : null

  const handleFavoriteToggle = async () => {
    if (!user) {
      toast.info('Faça login para salvar canais aos favoritos!')
      return
    }
    if (!channel) return

    if (isFav && favRecord) {
      const ok = await removeFavorite(favRecord.id)
      if (ok) {
        setFavorites((prev) => prev.filter((f) => f.id !== favRecord.id))
        toast.success(`Canal ${channel.name} removido dos favoritos`)
      }
    } else {
      const created = await addFavorite(user.id, channel.id)
      if (created) {
        setFavorites((prev) => [...prev, created])
        toast.success(`Canal ${channel.name} adicionado aos favoritos!`)
      }
    }
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link do canal copiado para a área de transferência!')
    }
  }

  // Next / Previous Channel zap
  const currentIndex = allChannels.findIndex((c) => c.slug === slug)
  const prevChannel =
    currentIndex > 0 ? allChannels[currentIndex - 1] : allChannels[allChannels.length - 1]
  const nextChannel =
    currentIndex < allChannels.length - 1 ? allChannels[currentIndex + 1] : allChannels[0]

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    )
  }

  if (!channel) {
    return (
      <div className="text-center py-24 space-y-4">
        <Tv className="h-16 w-16 text-zinc-600 mx-auto" />
        <h1 className="text-2xl font-black text-white">Canal não encontrado</h1>
        <p className="text-sm text-zinc-400">O canal solicitado não existe ou foi descontinuado.</p>
        <Button asChild className="bg-cyan-600 hover:bg-cyan-500 rounded-xl">
          <Link to="/canais">Ver todos os canais disponíveis</Link>
        </Button>
      </div>
    )
  }

  const category = channel.expand?.category_id

  return (
    <div className="space-y-8">
      {/* 1. Main Interactive Player */}
      <section aria-label="Área de reprodução de vídeo">
        <VideoPlayer
          streamUrl={channel.stream_url}
          backupUrl={channel.backup_url}
          isLive={channel.is_live}
          channelName={channel.name}
          channelNumber={channel.number}
          onSignalToggle={setUseBackupStream}
          isBackupActive={useBackupStream}
        />
      </section>

      {/* 2. Channel Metadata & Actions Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details, description and Program guide */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-zinc-900 border border-zinc-700/80 font-mono font-bold text-sm text-cyan-400">
                  CH {channel.number}
                </span>

                {channel.is_live && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-950/80 text-red-400 border border-red-800/80 font-black text-xs uppercase tracking-wider">
                    <Radio className="h-3 w-3 animate-pulse" />
                    AO VIVO
                  </span>
                )}

                {channel.resolution && (
                  <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-xs border border-zinc-700">
                    {channel.resolution}
                  </span>
                )}

                {category && (
                  <span
                    className="px-2.5 py-0.5 rounded text-xs font-semibold"
                    style={{
                      backgroundColor: `${category.color || '#38BDF8'}20`,
                      color: category.color || '#38BDF8',
                    }}
                  >
                    {category.name}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white">{channel.name}</h1>

              {channel.current_program && (
                <p className="text-sm font-semibold text-cyan-400">
                  No ar agora: <span className="text-zinc-200">{channel.current_program}</span>
                </p>
              )}
            </div>

            {/* Quick Actions (Favorite, Share, Zap prev/next) */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {prevChannel && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white rounded-xl"
                  onClick={() => navigate(`/assistir/${prevChannel.slug}`)}
                  aria-label={`Canal anterior: ${prevChannel.name}`}
                  title={`CH ${prevChannel.number} - ${prevChannel.name}`}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              )}

              {nextChannel && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white rounded-xl"
                  onClick={() => navigate(`/assistir/${nextChannel.slug}`)}
                  aria-label={`Próximo canal: ${nextChannel.name}`}
                  title={`CH ${nextChannel.number} - ${nextChannel.name}`}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleFavoriteToggle}
                className={cn(
                  'border-zinc-800 bg-zinc-900 rounded-xl transition-colors',
                  isFav
                    ? 'text-red-500 border-red-800/80 bg-red-950/20'
                    : 'text-zinc-300 hover:text-red-400',
                )}
                aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              >
                <Heart className={cn('h-5 w-5', isFav && 'fill-red-500')} />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleShare}
                className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white rounded-xl"
                aria-label="Compartilhar canal"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Description */}
          {channel.description && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <Info className="h-4 w-4 text-cyan-400" />
                Sobre este canal
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/80">
                {channel.description}
              </p>
            </div>
          )}

          {/* Schedule Guide for this Channel */}
          <div className="space-y-3 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-cyan-400" />
                Grade de Programação do Canal
              </h2>
              <Link to="/guia" className="text-xs text-cyan-400 hover:underline">
                Ver Guia Geral Completo
              </Link>
            </div>

            {programs.length > 0 ? (
              <div className="space-y-2.5">
                {programs.map((p) => {
                  return (
                    <div
                      key={p.id}
                      className="flex items-start gap-3.5 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:bg-zinc-850/80 transition-colors"
                    >
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-400 pt-0.5 min-w-[90px]">
                        <Clock className="h-3.5 w-3.5" />
                        {p.start_time} - {p.end_time}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm text-zinc-100 truncate">{p.title}</h3>
                          {p.rating && (
                            <span className="text-[10px] px-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-400">
                              {p.rating}
                            </span>
                          )}
                          {p.genre && (
                            <span className="text-[10px] text-zinc-500 font-medium">
                              • {p.genre}
                            </span>
                          )}
                        </div>
                        {p.description && (
                          <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                            {p.description}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic p-3 bg-zinc-900/30 rounded-xl">
                Grade de horários sendo sincronizada para este canal.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Fast Channel Switcher list */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyan-400" />
              Mudar de Canal ({allChannels.length})
            </h2>
            <Link to="/canais" className="text-xs text-cyan-400 hover:underline">
              Explorar todos
            </Link>
          </div>

          <div
            className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-2 max-h-[580px] overflow-y-auto space-y-1.5 divide-y divide-zinc-800/40"
            role="list"
            aria-label="Lista rápida de canais"
          >
            {allChannels.map((c) => {
              const isCurrent = c.slug === slug
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigate(`/assistir/${c.slug}`)}
                  className={cn(
                    'w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-colors group cursor-pointer focus:outline-none focus:ring-1 focus:ring-cyan-500',
                    isCurrent
                      ? 'bg-cyan-950/70 border border-cyan-800/80 text-white'
                      : 'hover:bg-zinc-800/60 text-zinc-300',
                  )}
                >
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-zinc-950 flex-shrink-0 border border-zinc-800 flex items-center justify-center">
                    {c.logo ? (
                      <img
                        src={c.logo}
                        alt=""
                        className="w-full h-full object-cover"
                        width={40}
                        height={40}
                      />
                    ) : (
                      <span className="text-xs font-black text-cyan-400">{c.number}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-cyan-400">
                        CH {c.number}
                      </span>
                      <span className="text-sm font-semibold truncate group-hover:text-cyan-300">
                        {c.name}
                      </span>
                    </div>
                    {c.current_program && (
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {c.current_program}
                      </p>
                    )}
                  </div>

                  {c.is_live && (
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
