import { useState, useEffect } from 'react'

export function BroadcastClock() {
  const [timeStr, setTimeStr] = useState<string>('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      setTimeStr(`${hours}:${minutes}:${seconds}`)
    }

    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-2 px-3 rounded-lg bg-zinc-950/70 border border-zinc-800/80 shadow-inner">
      <div className="flex items-center gap-1.5 mb-0.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
        </span>
        <span className="text-[10px] font-black tracking-widest text-red-400 uppercase">
          AO VIVO
        </span>
      </div>
      <div className="font-mono text-base font-bold text-zinc-100 tracking-wider select-none">
        {timeStr || '00:00:00'}
      </div>
    </div>
  )
}
