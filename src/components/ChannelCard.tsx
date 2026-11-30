import React from 'react'
import { Link } from 'react-router-dom'
import { Radio, Heart } from 'lucide-react'
import type { Channel } from '@/types/tv'
import { useAuth } from '@/context/AuthContext'
import { addFavorite, removeFavorite } from '@/services/tv'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface ChannelCardProps {
  channel: Channel
  isFavorite?: boolean
  favoriteId?: string
  onFavoriteToggle?: () => void
  showProgress?: string
}

export function ChannelCard({
  channel,
  isFavorite,
  favoriteId,
  onFavoriteToggle,
  showProgress,
}: ChannelCardProps) {
  const { user } = useAuth()
  const cat = channel.expand?.category_id
  const catColor = cat?.color || '#38BDF8'

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      toast.info('Faça login para salvar seus canais favoritos!')
      return
    }

    if (isFavorite && favoriteId) {
      const ok = await removeFavorite(favoriteId)
      if (ok) {
        toast.success(`Canal ${channel.name} removido dos favoritos`)
        if (onFavoriteToggle) onFavoriteToggle()
      }
    } else {
      const created = await addFavorite(user.id, channel.id)
      if (created) {
        toast.success(`Canal ${channel.name} adicionado aos favoritos!`)
        if (onFavoriteToggle) onFavoriteToggle()
      }
    }
  }

  // Get Initials for fallback logo
  const initials = channel.name
    .split(' ')
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase()

  return (
    <div className="group relative rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-cyan-500/50 hover:bg-zinc-800/60 p-3 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-950/30">
      {/* Top Banner / Logo Area */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center border border-zinc-800/60">
        {/* Subtle Category Gradient Background */}
        <div
          className="absolute inset-0 opacity-20 group-hover:opacity-35 transition-opacity"
          style={{ background: `radial-gradient(circle at center, ${catColor}, transparent 70%)` }}
        />

        {/* Channel Logo or Initials */}
        {channel.logo ? (
          <img
            src={channel.logo}
            alt=""
            className="w-16 h-16 object-contain z-10 transition-transform duration-300 group-hover:scale-105"
            width={64}
            height={64}
            loading="lazy"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg z-10"
            style={{ backgroundColor: catColor }}
          >
            {initials}
          </div>
        )}

        {/* Channel Number Badge */}
        <div className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded-md bg-zinc-950/90 border border-zinc-700/80 text-[11px] font-mono font-bold text-cyan-400 tabular-nums">
          CH {channel.number}
        </div>

        {/* Live Badge */}
        {channel.is_live && (
          <div className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950/90 border border-red-700/80 text-[10px] font-bold text-red-400 uppercase tracking-wider">
            <Radio className="h-2.5 w-2.5 animate-pulse" />
            Ao Vivo
          </div>
        )}

        {/* Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="absolute bottom-2 right-2 z-20 p-1.5 rounded-full bg-zinc-950/80 border border-zinc-700/80 text-zinc-400 hover:text-red-400 hover:scale-110 transition-all"
          aria-label={
            isFavorite ? `Remover ${channel.name} dos favoritos` : `Favoritar ${channel.name}`
          }
        >
          <Heart className={cn('h-3.5 w-3.5', isFavorite && 'fill-red-500 text-red-500')} />
        </button>

        {/* Watch Progress badge if present */}
        {showProgress && (
          <div className="absolute bottom-2 left-2 z-20 px-2 py-0.5 rounded bg-zinc-950/90 border border-zinc-700/70 text-[10px] text-zinc-300">
            {showProgress}
          </div>
        )}
      </div>

      {/* Info Area */}
      <div className="mt-3 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-sm text-zinc-100 group-hover:text-cyan-300 line-clamp-1 transition-colors">
            {/* Stretched link pattern for accessibility */}
            <Link
              to={`/assistir/${channel.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {channel.name}
            </Link>
          </h3>
        </div>

        {channel.current_program ? (
          <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
            <span className="text-zinc-500 font-semibold">Agora: </span>
            {channel.current_program}
          </p>
        ) : (
          <p className="mt-1 text-xs text-zinc-500 line-clamp-1">
            {cat?.name || 'Programação Geral'}
          </p>
        )}

        <div className="mt-2.5 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="truncate max-w-[120px] font-medium" style={{ color: catColor }}>
            {cat?.name || 'Geral'}
          </span>
          {channel.resolution && (
            <span className="font-mono px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/60">
              {channel.resolution}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
