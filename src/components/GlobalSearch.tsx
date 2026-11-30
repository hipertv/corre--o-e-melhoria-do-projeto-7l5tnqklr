import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Radio, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { getChannels } from '@/services/tv'
import type { Channel } from '@/types/tv'

interface GlobalSearchProps {
  onSelect?: () => void
  isMobileModal?: boolean
}

export function GlobalSearch({ onSelect, isMobileModal }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [channels, setChannels] = useState<Channel[]>([])
  const [results, setResults] = useState<Channel[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getChannels().then(setChannels)
  }, [])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setIsOpen(false)
      return
    }

    const q = query.toLowerCase().trim()
    const filtered = channels
      .filter(
        (ch) =>
          ch.name.toLowerCase().includes(q) ||
          (ch.current_program && ch.current_program.toLowerCase().includes(q)),
      )
      .slice(0, 8)

    setResults(filtered)
    setIsOpen(true)
  }, [query, channels])

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (slug: string) => {
    setIsOpen(false)
    setQuery('')
    if (onSelect) onSelect()
    navigate(`/assistir/${slug}`)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (results.length > 0) {
        handleSelect(results[0].slug)
      } else if (query.trim()) {
        navigate(`/canais?busca=${encodeURIComponent(query.trim())}`)
        setIsOpen(false)
        if (onSelect) onSelect()
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search
          className="absolute left-3.5 h-4 w-4 text-zinc-400 pointer-events-none"
          aria-hidden="true"
        />
        <Input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim() && results.length > 0) setIsOpen(true)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Buscar canais ou programas…"
          className="pl-10 pr-9 h-10 bg-zinc-900/80 border-zinc-700/80 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-cyan-500 rounded-xl text-sm backdrop-blur-md"
          aria-label="Buscar canais ou programas"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setResults([])
              setIsOpen(false)
              inputRef.current?.focus()
            }}
            className="absolute right-3 p-0.5 text-zinc-400 hover:text-zinc-200 transition-colors"
            aria-label="Limpar busca"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div
          className={`absolute left-0 right-0 mt-2 bg-zinc-950/95 border border-zinc-800 rounded-xl shadow-2xl backdrop-blur-xl z-50 overflow-hidden divide-y divide-zinc-800/60 ${
            isMobileModal ? 'max-h-[60vh] overflow-y-auto' : 'max-h-96 overflow-y-auto'
          }`}
          role="listbox"
          aria-label="Resultados da busca"
        >
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 bg-zinc-900/60 flex items-center justify-between">
            <span>Canais Encontrados ({results.length})</span>
            <span className="text-[10px] text-zinc-500 font-mono">Pressione Enter</span>
          </div>

          {results.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleSelect(ch.slug)}
              className="w-full text-left px-3 py-2.5 flex items-center gap-3 hover:bg-zinc-800/70 transition-colors group cursor-pointer focus:outline-none focus:bg-zinc-800/80"
              role="option"
              aria-selected="false"
            >
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-zinc-900 flex-shrink-0 border border-zinc-800 flex items-center justify-center">
                {ch.logo ? (
                  <img
                    src={ch.logo}
                    alt=""
                    className="w-full h-full object-cover"
                    width={40}
                    height={40}
                  />
                ) : (
                  <span className="text-xs font-black text-cyan-400">{ch.number}</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-cyan-400">CH {ch.number}</span>
                  <span className="text-sm font-semibold text-zinc-100 truncate group-hover:text-cyan-300">
                    {ch.name}
                  </span>
                </div>
                {ch.current_program && (
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{ch.current_program}</p>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {ch.is_live && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-800/60">
                    <Radio className="h-2.5 w-2.5 animate-pulse" />
                    Ao Vivo
                  </span>
                )}
                {ch.resolution && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {ch.resolution}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {isOpen && query.trim() && results.length === 0 && (
        <div className="absolute left-0 right-0 mt-2 p-4 bg-zinc-950/95 border border-zinc-800 rounded-xl shadow-2xl backdrop-blur-xl z-50 text-center">
          <p className="text-xs text-zinc-400">Nenhum canal encontrado para &quot;{query}&quot;</p>
          <button
            type="button"
            onClick={() => {
              navigate(`/canais?busca=${encodeURIComponent(query.trim())}`)
              setIsOpen(false)
              if (onSelect) onSelect()
            }}
            className="mt-2 text-xs text-cyan-400 hover:underline"
          >
            Ver todos os canais com essa busca
          </button>
        </div>
      )}
    </div>
  )
}
