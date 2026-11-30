import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Play, Info, Radio, Sparkles, ChevronRight, History } from 'lucide-react'
import { getChannels, getCategories, getWatchHistory, getFavorites } from '@/services/tv'
import type { Channel, Category, WatchHistory as IWatchHistory, Favorite } from '@/types/tv'
import { useAuth } from '@/context/AuthContext'
import { ChannelCard } from '@/components/ChannelCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export default function Index() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [history, setHistory] = useState<IWatchHistory[]>([])
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [selectedCatSlug, setSelectedCatSlug] = useState<string>('todos')
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Início | WebStream 2026'
  }, [])

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const [cats, chs] = await Promise.all([getCategories(), getChannels()])
      setCategories(cats)
      setChannels(chs)

      if (user?.id) {
        const [hist, favs] = await Promise.all([getWatchHistory(user.id), getFavorites(user.id)])
        setHistory(hist)
        setFavorites(favs)
      }
      setLoading(false)
    }

    loadData()
  }, [user?.id])

  const refreshFavorites = async () => {
    if (user?.id) {
      const favs = await getFavorites(user.id)
      setFavorites(favs)
    }
  }

  // Hero Featured Channel (first featured, fallback first live, fallback first channel)
  const heroChannel =
    channels.find((c) => c.is_featured) || channels.find((c) => c.is_live) || channels[0]

  // Filtered lists
  const filterBySelectedCat = (list: Channel[]) => {
    if (selectedCatSlug === 'todos') return list
    const foundCat = categories.find((c) => c.slug === selectedCatSlug)
    if (!foundCat) return list
    return list.filter((c) => c.category_id === foundCat.id)
  }

  const liveChannels = filterBySelectedCat(channels.filter((c) => c.is_live))
  const featuredChannels = filterBySelectedCat(channels.filter((c) => c.is_featured))
  const allFilteredChannels = filterBySelectedCat(channels)

  const heroCategory = heroChannel?.expand?.category_id
  const heroCatColor = heroCategory?.color || '#06b6d4'

  return (
    <div className="space-y-10">
      {/* 1. Cinematic Hero Spotlight (min-height 420px on desktop) */}
      {loading ? (
        <Skeleton className="h-[420px] w-full rounded-3xl" />
      ) : heroChannel ? (
        <section
          aria-label="Canal em destaque"
          className="relative min-h-[380px] sm:min-h-[440px] rounded-3xl overflow-hidden border border-zinc-800/80 bg-zinc-950 p-6 sm:p-10 flex flex-col justify-end shadow-2xl"
        >
          {/* Background Ambient Glow & Scanline motif */}
          <div
            className="absolute inset-0 opacity-25 mix-blend-screen pointer-events-none transition-transform duration-1000 motion-safe:scale-105"
            style={{
              background: `radial-gradient(circle at 75% 30%, ${heroCatColor} 0%, rgba(15, 23, 42, 0.4) 60%, transparent 100%)`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, #000, #000 2px, transparent 2px, transparent 4px)',
            }}
          />

          {/* Hero Content */}
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {heroChannel.is_live ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/90 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-red-900/50">
                  <Radio className="h-3 w-3 animate-pulse" />
                  AO VIVO
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300 font-mono text-xs border border-zinc-700">
                  {heroChannel.resolution || 'HD'}
                </span>
              )}

              <span className="px-2.5 py-1 rounded-md bg-zinc-900/90 text-cyan-400 font-mono font-bold text-xs border border-zinc-700/80">
                CH {heroChannel.number}
              </span>

              {heroCategory && (
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-semibold backdrop-blur-md"
                  style={{
                    backgroundColor: `${heroCatColor}20`,
                    color: heroCatColor,
                    border: `1px solid ${heroCatColor}40`,
                  }}
                >
                  {heroCategory.name}
                </span>
              )}
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                {heroChannel.name}
              </h1>
              {heroChannel.current_program && (
                <p className="mt-2 text-base sm:text-lg font-medium text-cyan-300 line-clamp-1">
                  Agora: <span className="text-zinc-200">{heroChannel.current_program}</span>
                </p>
              )}
            </div>

            <p className="text-sm sm:text-base text-zinc-300 line-clamp-2 sm:line-clamp-3 leading-relaxed">
              {heroChannel.description ||
                'Assista a transmissão ao vivo em altíssima qualidade de som e vídeo com a tecnologia WebStream 2026.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold rounded-xl shadow-xl shadow-cyan-950/80"
              >
                <Link to={`/assistir/${heroChannel.slug}`}>
                  <Play className="mr-2 h-5 w-5 fill-black" />
                  Assistir agora
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-zinc-700/80 hover:bg-zinc-850 bg-zinc-900/70 text-zinc-100 rounded-xl"
              >
                <Link to={`/assistir/${heroChannel.slug}`}>
                  <Info className="mr-2 h-5 w-5 text-cyan-400" />
                  Ver ficha técnica
                </Link>
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      {/* 2. Category Chips Row */}
      <section aria-label="Filtrar por categoria" className="relative">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCatSlug('todos')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 border ${
              selectedCatSlug === 'todos'
                ? 'bg-cyan-500 text-black border-cyan-400 shadow-md shadow-cyan-950/60'
                : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-100 hover:border-zinc-700'
            }`}
          >
            Todos os Canais ({channels.length})
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCatSlug === cat.slug
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCatSlug(cat.slug)
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 border flex items-center gap-2 ${
                  isSelected
                    ? 'shadow-md'
                    : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-100 hover:border-zinc-700'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: cat.color || '#38BDF8',
                        color: '#000',
                        borderColor: cat.color || '#38BDF8',
                      }
                    : {}
                }
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isSelected ? '#000' : cat.color || '#38BDF8' }}
                />
                {cat.name}
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Continue Watching Row (Logged-in users with history) */}
      {user && history.length > 0 && (
        <section aria-labelledby="heading-history" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="heading-history"
              className="text-xl font-extrabold text-zinc-100 flex items-center gap-2"
            >
              <History className="h-5 w-5 text-cyan-400" />
              Continuar Assistindo
            </h2>
            <Link
              to="/historico"
              className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1"
            >
              Ver histórico completo
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {history.slice(0, 4).map((item) => {
              const ch = item.expand?.channel_id
              if (!ch) return null
              const isFav = favorites.some((f) => f.channel_id === ch.id)
              const fav = favorites.find((f) => f.channel_id === ch.id)
              return (
                <ChannelCard
                  key={item.id}
                  channel={ch}
                  isFavorite={isFav}
                  favoriteId={fav?.id}
                  onFavoriteToggle={refreshFavorites}
                  showProgress={`${item.duration_minutes || 5} min assistidos`}
                />
              )
            })}
          </div>
        </section>
      )}

      {/* 4. "Ao Vivo Agora" Row */}
      {liveChannels.length > 0 && (
        <section aria-labelledby="heading-live" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="heading-live"
              className="text-xl font-extrabold text-zinc-100 flex items-center gap-2"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
              </span>
              Ao Vivo Agora ({liveChannels.length})
            </h2>
            <Link
              to="/canais?ordem=ao-vivo"
              className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1"
            >
              Ver todos ao vivo
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {liveChannels.slice(0, 4).map((ch) => {
              const isFav = favorites.some((f) => f.channel_id === ch.id)
              const fav = favorites.find((f) => f.channel_id === ch.id)
              return (
                <ChannelCard
                  key={ch.id}
                  channel={ch}
                  isFavorite={isFav}
                  favoriteId={fav?.id}
                  onFavoriteToggle={refreshFavorites}
                />
              )
            })}
          </div>
        </section>
      )}

      {/* 5. "Em Alta" Row */}
      {featuredChannels.length > 0 && (
        <section aria-labelledby="heading-featured" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="heading-featured"
              className="text-xl font-extrabold text-zinc-100 flex items-center gap-2"
            >
              <Sparkles className="h-5 w-5 text-amber-400" />
              Em Alta na WebStream
            </h2>
            <Link
              to="/canais"
              className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1"
            >
              Explorar catálogo
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredChannels.slice(0, 4).map((ch) => {
              const isFav = favorites.some((f) => f.channel_id === ch.id)
              const fav = favorites.find((f) => f.channel_id === ch.id)
              return (
                <ChannelCard
                  key={ch.id}
                  channel={ch}
                  isFavorite={isFav}
                  favoriteId={fav?.id}
                  onFavoriteToggle={refreshFavorites}
                />
              )
            })}
          </div>
        </section>
      )}

      {/* 6. "Todos os Canais" quick grid (first 12) */}
      <section aria-labelledby="heading-all" className="space-y-4 pt-4 border-t border-zinc-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="heading-all" className="text-xl font-extrabold text-zinc-100">
              Grade Geral de Canais
            </h2>
            <p className="text-xs text-zinc-400">
              Transmissão digital contínua em múltiplos formatos
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-xs font-semibold text-cyan-400"
          >
            <Link to="/canais">Ver todos os canais →</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {allFilteredChannels.slice(0, 12).map((ch) => {
            const isFav = favorites.some((f) => f.channel_id === ch.id)
            const fav = favorites.find((f) => f.channel_id === ch.id)
            return (
              <ChannelCard
                key={ch.id}
                channel={ch}
                isFavorite={isFav}
                favoriteId={fav?.id}
                onFavoriteToggle={refreshFavorites}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}
