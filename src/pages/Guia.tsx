import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Clock, Radio, Play, ChevronRight, Search, X } from 'lucide-react'
import { getAllPrograms, getChannels, getCategories } from '@/services/tv'
import type { Program, Channel, Category } from '@/types/tv'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export default function Guia() {
  const [programs, setPrograms] = useState<Program[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('todas')

  useEffect(() => {
    document.title = 'Guia de Programação (EPG) | WebStream 2026'
  }, [])

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [progs, chs, cats] = await Promise.all([
        getAllPrograms(),
        getChannels(),
        getCategories(),
      ])
      setPrograms(progs)
      setChannels(chs)
      setCategories(cats)
      setLoading(false)
    }
    load()
  }, [])

  // Group programs by channel
  const channelsWithPrograms = useMemo(() => {
    return channels
      .filter((ch) => {
        if (selectedCategory !== 'todas') {
          const cat = categories.find((c) => c.slug === selectedCategory)
          if (cat && ch.category_id !== cat.id) return false
        }
        return true
      })
      .map((ch) => {
        let chPrograms = programs.filter((p) => p.channel_id === ch.id)

        if (search.trim()) {
          const q = search.toLowerCase().trim()
          const matchesChannel = ch.name.toLowerCase().includes(q)
          chPrograms = chPrograms.filter(
            (p) =>
              matchesChannel ||
              p.title.toLowerCase().includes(q) ||
              (p.genre && p.genre.toLowerCase().includes(q)) ||
              (p.description && p.description.toLowerCase().includes(q)),
          )
        }

        return {
          channel: ch,
          programs: chPrograms.sort((a, b) => a.start_time.localeCompare(b.start_time)),
        }
      })
      .filter((item) => (search.trim() ? item.programs.length > 0 : true))
  }, [channels, programs, categories, selectedCategory, search])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <CalendarDays className="h-7 w-7 text-cyan-400" />
              Guia de Programação (EPG)
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800/80 text-cyan-300 font-bold text-xs">
              Horário de Brasília
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Acompanhe a grade completa com horários, sinopses e classificação indicativa dos canais
            WebStream.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por programa ou canal…"
            className="pl-10 pr-8 h-10 bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-xl"
            aria-label="Buscar por programa ou canal no guia"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter by Category */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedCategory('todas')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
            selectedCategory === 'todas'
              ? 'bg-cyan-500 text-black border-cyan-400 shadow-sm'
              : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200'
          }`}
        >
          Todas as Categorias
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.slug
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                isSelected
                  ? 'shadow-sm'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200'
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

      {/* EPG Timeline by Channel */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : channelsWithPrograms.length > 0 ? (
        <div className="space-y-6">
          {channelsWithPrograms.map(({ channel, programs: chProgs }) => {
            const cat = channel.expand?.category_id
            return (
              <div
                key={channel.id}
                className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 sm:p-5 space-y-4 hover:border-zinc-700/80 transition-colors"
              >
                {/* Channel Header inside EPG row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/60 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-zinc-950 flex-shrink-0 border border-zinc-800 flex items-center justify-center">
                      {channel.logo ? (
                        <img
                          src={channel.logo}
                          alt=""
                          className="w-full h-full object-cover"
                          width={44}
                          height={44}
                        />
                      ) : (
                        <span className="text-xs font-black text-cyan-400">{channel.number}</span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-[11px] font-mono font-bold text-cyan-400">
                          CH {channel.number}
                        </span>
                        <h2 className="text-base font-bold text-white">{channel.name}</h2>
                        {channel.is_live && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950/80 text-red-400 border border-red-800/80 font-black text-[10px] uppercase">
                            <Radio className="h-2.5 w-2.5 animate-pulse" />
                            Ao Vivo
                          </span>
                        )}
                      </div>
                      {cat && (
                        <p className="text-xs text-zinc-500 mt-0.5" style={{ color: cat.color }}>
                          {cat.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    asChild
                    size="sm"
                    className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-xs self-start sm:self-auto"
                  >
                    <Link to={`/assistir/${channel.slug}`}>
                      <Play className="mr-1.5 h-3.5 w-3.5 fill-white" />
                      Assistir Agora
                    </Link>
                  </Button>
                </div>

                {/* Programs Horizontal Timeline */}
                {chProgs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {chProgs.map((p) => {
                      return (
                        <div
                          key={p.id}
                          className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80 hover:bg-zinc-900/90 transition-colors flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-cyan-400">
                                <Clock className="h-3 w-3" />
                                {p.start_time} - {p.end_time}
                              </span>
                              <div className="flex items-center gap-1">
                                {p.rating && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
                                    {p.rating}
                                  </span>
                                )}
                                {p.genre && (
                                  <span className="text-[10px] text-zinc-400 font-medium">
                                    {p.genre}
                                  </span>
                                )}
                              </div>
                            </div>

                            <h3 className="font-bold text-sm text-zinc-100 line-clamp-1">
                              {p.title}
                            </h3>
                            {p.description && (
                              <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                                {p.description}
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 italic p-3 bg-zinc-950/40 rounded-xl">
                    Nenhum programa cadastrado para este canal no momento.
                  </p>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-zinc-900/30 border border-zinc-800/60 rounded-3xl p-8 space-y-3">
          <CalendarDays className="h-12 w-12 text-zinc-600 mx-auto" />
          <h2 className="text-lg font-bold text-zinc-200">Nenhum programa encontrado</h2>
          <p className="text-sm text-zinc-400">
            Tente buscar com outro termo ou selecione uma categoria diferente.
          </p>
        </div>
      )}
    </div>
  )
}
