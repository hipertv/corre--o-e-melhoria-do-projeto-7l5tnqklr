import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Tv, ArrowRight } from 'lucide-react'
import { getFavorites } from '@/services/tv'
import type { Favorite } from '@/types/tv'
import { useAuth } from '@/context/AuthContext'
import { ChannelCard } from '@/components/ChannelCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export default function Favoritos() {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Meus Favoritos | WebStream 2026'
  }, [])

  const loadFavorites = async () => {
    if (!user?.id) return
    setLoading(true)
    const favs = await getFavorites(user.id)
    setFavorites(favs)
    setLoading(false)
  }

  useEffect(() => {
    loadFavorites()
  }, [user?.id])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-zinc-900 pb-5">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Heart className="h-7 w-7 text-red-500 fill-red-500" />
            Canais Favoritos
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-red-950/80 border border-red-800/80 text-red-300 font-bold text-xs">
            {favorites.length} {favorites.length === 1 ? 'canal salvo' : 'canais salvos'}
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-400">
          Seus canais preferidos organizados para acesso rápido e direto na sala de transmissão.
        </p>
      </div>

      {/* Grid of Favorite Channels */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full rounded-2xl" />
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {favorites.map((fav) => {
            const ch = fav.expand?.channel_id
            if (!ch) return null
            return (
              <ChannelCard
                key={fav.id}
                channel={ch}
                isFavorite={true}
                favoriteId={fav.id}
                onFavoriteToggle={loadFavorites}
              />
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800/60 rounded-3xl p-8 space-y-4 max-w-lg mx-auto">
          <div className="h-16 w-16 rounded-full bg-red-950/40 border border-red-800/60 flex items-center justify-center mx-auto text-red-500">
            <Heart className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-zinc-200">Nenhum canal favoritado ainda</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Clique no ícone de coração nos canais para adicioná-los à sua lista de acesso rápido.
            </p>
          </div>
          <Button asChild className="bg-cyan-600 hover:bg-cyan-500 rounded-xl">
            <Link to="/canais">
              <Tv className="mr-2 h-4 w-4" />
              Explorar Catálogo de Canais
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
