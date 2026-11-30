import React, { createContext, useContext, useState, useEffect } from 'react'
import type { Channel } from '@/types/tv'
import { recordWatchHistory } from '@/services/tv'
import { useAuth } from './AuthContext'

interface PlayerContextType {
  activeChannel: Channel | null
  isPlaying: boolean
  playChannel: (channel: Channel) => void
  togglePlay: () => void
  closeMiniPlayer: () => void
  useBackupStream: boolean
  setUseBackupStream: (useBackup: boolean) => void
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined)

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [useBackupStream, setUseBackupStream] = useState<boolean>(false)
  const { user } = useAuth()

  const playChannel = (channel: Channel) => {
    setActiveChannel(channel)
    setIsPlaying(true)
    setUseBackupStream(false)

    // Save to watch history if user is logged in
    if (user?.id) {
      recordWatchHistory(user.id, channel.id, 5).catch(() => {})
    }
  }

  const togglePlay = () => {
    setIsPlaying((prev) => !prev)
  }

  const closeMiniPlayer = () => {
    setActiveChannel(null)
    setIsPlaying(false)
    setUseBackupStream(false)
  }

  // Periodic history bump while actively playing
  useEffect(() => {
    if (!isPlaying || !activeChannel || !user?.id) return
    const interval = setInterval(() => {
      recordWatchHistory(user.id, activeChannel.id, 2).catch(() => {})
    }, 120000) // every 2 minutes
    return () => clearInterval(interval)
  }, [isPlaying, activeChannel, user?.id])

  return (
    <PlayerContext.Provider
      value={{
        activeChannel,
        isPlaying,
        playChannel,
        togglePlay,
        closeMiniPlayer,
        useBackupStream,
        setUseBackupStream,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) {
    throw new Error('usePlayer deve ser usado dentro de PlayerProvider')
  }
  return context
}
