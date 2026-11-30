import React, { useState, useEffect, useRef } from 'react'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Radio,
  RefreshCw,
  Sliders,
  AlertTriangle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'

interface VideoPlayerProps {
  streamUrl: string
  backupUrl?: string
  isLive?: boolean
  channelName: string
  channelNumber: number
  onSignalToggle?: (useBackup: boolean) => void
  isBackupActive?: boolean
}

export function VideoPlayer({
  streamUrl,
  backupUrl,
  isLive,
  channelName,
  channelNumber,
  onSignalToggle,
  isBackupActive = false,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [selectedQuality, setSelectedQuality] = useState<'Auto' | '1080p' | '720p' | '480p'>('Auto')
  const [showQualityMenu, setShowQualityMenu] = useState(false)
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const activeUrl = isBackupActive && backupUrl ? backupUrl : streamUrl

  // Setup stream playback (standard HTML5 video tag with HLS native support or fallback)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    setHasError(false)
    video.src = activeUrl
    video.load()

    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true)
        })
        .catch(() => {
          // Autoplay blocked without user interaction or video source issue
          setIsPlaying(false)
        })
    }

    const handleError = () => {
      // If primary fails and backup is available and not yet active, auto switch or show notice
      setHasError(true)
    }

    video.addEventListener('error', handleError)
    return () => {
      video.removeEventListener('error', handleError)
    }
  }, [activeUrl])

  // Mouse idle detection to auto-hide controls
  const handleMouseMove = () => {
    setShowControls(true)
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current)
    hideControlsTimer.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false)
        setShowQualityMenu(false)
      }
    }, 3500)
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    if (isMuted) {
      video.muted = false
      video.volume = volume || 0.8
      setIsMuted(false)
    } else {
      video.muted = true
      setIsMuted(true)
    }
  }

  const handleVolumeChange = (values: number[]) => {
    const val = values[0]
    setVolume(val)
    const video = videoRef.current
    if (!video) return
    video.volume = val
    if (val === 0) {
      video.muted = true
      setIsMuted(true)
    } else if (isMuted) {
      video.muted = false
      setIsMuted(false)
    }
  }

  const toggleFullscreen = () => {
    const container = containerRef.current
    if (!container) return

    if (!document.fullscreenElement) {
      container
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {})
    } else {
      document
        .exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => {})
    }
  }

  // Reload current stream
  const reloadStream = () => {
    const video = videoRef.current
    if (!video) return
    setHasError(false)
    video.src = activeUrl
    video.load()
    video.play().catch(() => {})
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-zinc-800 shadow-2xl select-none group"
      role="region"
      aria-label={`Reprodutor de vídeo para ${channelName}`}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        playsInline
      />

      {/* Broadcast Watermark overlay (top-left) */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-md bg-zinc-950/80 backdrop-blur-md border border-zinc-700/80 font-mono font-bold text-xs text-cyan-400">
          CH {channelNumber}
        </div>
        <div className="font-extrabold text-xs tracking-wider text-white drop-shadow-md">
          {channelName}
        </div>
      </div>

      {/* Live Badge Watermark (top-right) */}
      {isLive && (
        <div className="absolute top-4 right-4 z-20 pointer-events-none flex items-center gap-2">
          {isBackupActive && (
            <span className="px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 font-bold text-[10px] border border-amber-800/80 backdrop-blur-md">
              Sinal Reserva
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600/90 text-white font-black text-xs uppercase tracking-wider backdrop-blur-md shadow-lg shadow-red-950/80">
            <Radio className="h-3 w-3 animate-pulse" />
            AO VIVO
          </span>
        </div>
      )}

      {/* Stream Error Overlay */}
      {hasError && (
        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 text-center z-30 space-y-4">
          <AlertTriangle className="h-12 w-12 text-amber-400 animate-pulse" />
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-zinc-100">Sinal temporariamente instável</h4>
            <p className="text-xs text-zinc-400 max-w-sm">
              Não foi possível estabelecer conexão com o fluxo primário de vídeo. Você pode tentar
              recarregar ou alternar para o sinal reserva.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="sm"
              onClick={reloadStream}
              className="bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Tentar reconectar
            </Button>
            {backupUrl && onSignalToggle && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onSignalToggle(!isBackupActive)}
                className="border-zinc-700 text-zinc-200 hover:bg-zinc-800 rounded-xl"
              >
                Alternar para {isBackupActive ? 'Sinal Primário' : 'Sinal Reserva'}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Control Overlay Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 sm:p-5 transition-opacity duration-300 flex items-center justify-between gap-3 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Left controls */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={togglePlay}
            className="h-10 w-10 text-white hover:bg-white/20 rounded-xl"
            aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white" />}
          </Button>

          {/* Volume control with slider */}
          <div className="flex items-center gap-2 group/vol">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={toggleMute}
              className="h-9 w-9 text-white hover:bg-white/20 rounded-xl"
              aria-label={isMuted ? 'Ativar som' : 'Desativar som'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-5 w-5" />
              ) : (
                <Volume2 className="h-5 w-5" />
              )}
            </Button>
            <div className="w-20 hidden sm:block">
              <Slider
                value={[isMuted ? 0 : volume]}
                min={0}
                max={1}
                step={0.05}
                onValueChange={handleVolumeChange}
                aria-label="Volume"
              />
            </div>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Signal toggle button if backup URL is present */}
          {backupUrl && onSignalToggle && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onSignalToggle(!isBackupActive)}
              className="text-xs text-zinc-300 hover:text-cyan-400 hover:bg-white/10 rounded-xl h-9 px-2.5 font-mono"
              aria-label="Alternar sinal de transmissão"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isBackupActive ? 'Reserva' : 'Principal'}</span>
            </Button>
          )}

          {/* Quality selector dropdown */}
          <div className="relative">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowQualityMenu(!showQualityMenu)}
              className="text-xs text-zinc-300 hover:text-white hover:bg-white/10 rounded-xl h-9 px-2.5 font-mono"
              aria-label="Selecionar qualidade de vídeo"
            >
              <Sliders className="mr-1.5 h-3.5 w-3.5" />
              {selectedQuality}
            </Button>

            {showQualityMenu && (
              <div className="absolute right-0 bottom-full mb-2 bg-zinc-950/95 border border-zinc-800 rounded-xl p-1.5 shadow-2xl backdrop-blur-xl z-30 flex flex-col min-w-28 text-xs">
                {(['Auto', '1080p', '720p', '480p'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setSelectedQuality(q)
                      setShowQualityMenu(false)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-left transition-colors ${
                      selectedQuality === q
                        ? 'bg-cyan-600 text-white font-bold'
                        : 'text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fullscreen Button */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={toggleFullscreen}
            className="h-10 w-10 text-white hover:bg-white/20 rounded-xl"
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
