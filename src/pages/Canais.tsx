import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Tv, Search, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react'
import { getChannels, getCategories, getFavorites } from '@/services/tv'
import type { Channel, Category, Favorite } from '@/types/tv'
import { useAuth } from '@/context/AuthContext'
import { ChannelCard } from '@/components/ChannelCard'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'

export default function Canais() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const currentCategory = searchParams.get('categoria') || 'todas'
  const currentResolution = searchParams.get('resolucao') || 'todas'
  const currentSort = searchParams.get('ordem') || 'numero'
  const currentSearch = searchParams.get('busca') || ''

  useEffect(() => {
    document.title = 'Canais | WebStream 2026'
  }, [])

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [cats, chs] = await Promise.all([getCategories(), getChannels()])
      setCategories(cats)
      setChannels(chs)

      if (user?.id) {
        const favs = await getFavorites(user.id)
        setFavorites(favs)
      }
      setLoading(false)
    }
    load()
  }, [user?.id])

  const refreshFavorites = async () => {
    if (user?.id) {
      const favs = await getFavorites(user.id)
      setFavorites(favs)
    }
  }

  // Update query params helper
  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'todas' || (key === 'ordem' && value === 'numero')) {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next)
  }

  // Filter & sort
  const filteredChannels = useMemo(() => {
    return channels
      .filter((ch) => {
        // Category filter
        if (currentCategory !== 'todas') {
          const cat = categories.find((c) => c.slug === currentCategory)
          if (cat && ch.category_id !== cat.id) return false
        }

        // Resolution filter
        if (currentResolution !== 'todas') {
          if (ch.resolution !== currentResolution) return false
        }

        // Search text
        if (currentSearch.trim()) {
          const q = currentSearch.toLowerCase().trim()
          const matchesName = ch.name.toLowerCase().includes(q)
          const matchesProg = ch.current_program
            ? ch.current_program.toLowerCase().includes(q)
            : false
          if (!matchesName && !matchesProg) return false
        }

        return true
      })
      .sort((a, b) => {
        if (currentSort === 'ao-vivo') {
          if (a.is_live === b.is_live) return a.number - b.number
          return a.is_live ? -1 : 1
        }
        if (currentSort === 'nome') {
          return a.name.localeCompare(b.name)
        }
        // Default: number
        return a.number - b.number
      })
  }, [channels, categories, currentCategory, currentResolution, currentSort, currentSearch])

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <Tv className="h-7 w-7 text-cyan-400" />
              Catálogo de Canais
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800/80 text-cyan-300 font-bold text-xs">
              {filteredChannels.length} canais
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Assista aos melhores canais ao vivo, filmes, esportes e notícias em alta resolução.
          </p>
        </div>

        {/* Search input in page */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            type="search"
            value={currentSearch}
            onChange={(e) => updateParam('busca', e.target.value)}
            placeholder="Filtrar por nome ou programa…"
            className="pl-10 pr-8 h-10 bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-xl"
            aria-label="Filtrar por nome ou programa"
          />
          {currentSearch && (
            <button
              type="button"
              onClick={() => updateParam('busca', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              aria-label="Limpar filtro de busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter and Sort controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-zinc-900/60 border border-zinc-800/80 p-3.5 rounded-2xl">
        {/* Categories Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1">
          <button
            type="button"
            onClick={() => updateParam('categoria', 'todas')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
              currentCategory === 'todas'
                ? 'bg-cyan-500 text-black border-cyan-400 shadow-sm'
                : 'bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            Todas as Categorias
          </button>

          {categories.map((cat) => {
            const isSelected = currentCategory === cat.slug
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('categoria', cat.slug)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                  isSelected
                    ? 'shadow-sm'
                    : 'bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200'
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

        {/* Resolution and Sort Dropdowns */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <Select
              value={currentResolution}
              onValueChange={(val) => updateParam('resolucao', val)}
            >
              <SelectTrigger
                className="w-36 h-9 bg-zinc-950 border-zinc-800 text-xs rounded-xl"
                aria-label="Filtrar por resolução"
              >
                <SelectValue placeholder="Resolução" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-200">
                <SelectItem value="todas">Todas as resoluções</SelectItem>
                <SelectItem value="SD">SD</SelectItem>
                <SelectItem value="HD">HD</SelectItem>
                <SelectItem value="FullHD">FullHD</SelectItem>
                <SelectItem value="4K">4K</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <ArrowUpDown className="h-3.5 w-3.5" />
            <Select value={currentSort} onValueChange={(val) => updateParam('ordem', val)}>
              <SelectTrigger
                className="w-36 h-9 bg-zinc-950 border-zinc-800 text-xs rounded-xl"
                aria-label="Ordenar canais"
              >
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-200">
                <SelectItem value="numero">Número</SelectItem>
                <SelectItem value="nome">Nome</SelectItem>
                <SelectItem value="ao-vivo">Ao vivo primeiro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Grid of Channels */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full rounded-2xl" />
          ))}
        </div>
      ) : filteredChannels.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredChannels.map((ch) => {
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
      ) : (
        <div className="text-center py-16 bg-zinc-900/30 border border-zinc-800/60 rounded-3xl p-8 space-y-3">
          <Tv className="h-12 w-12 text-zinc-600 mx-auto" />
          <h2 className="text-lg font-bold text-zinc-200">Nenhum canal corresponde aos filtros</h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Tente remover alguns filtros de resolução, categoria ou termo de busca para visualizar a
            programação.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchParams(new URLSearchParams())
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs transition-colors"
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </div>
  )
}
