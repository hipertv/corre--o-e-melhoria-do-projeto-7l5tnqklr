export interface Category {
  id: string
  name: string
  slug: string
  icon?: string
  color?: string
  order?: number
  created?: string
  updated?: string
}

export interface Channel {
  id: string
  name: string
  slug: string
  number: number
  category_id: string
  stream_url: string
  backup_url?: string
  logo?: string
  description?: string
  is_live?: boolean
  is_featured?: boolean
  resolution?: 'SD' | 'HD' | 'FullHD' | '4K'
  current_program?: string
  created?: string
  updated?: string
  expand?: {
    category_id?: Category
  }
}

export interface Program {
  id: string
  channel_id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  rating?: string
  genre?: string
  created?: string
  updated?: string
  expand?: {
    channel_id?: Channel
  }
}

export interface Favorite {
  id: string
  user_id: string
  channel_id: string
  created?: string
  updated?: string
  expand?: {
    channel_id?: Channel
  }
}

export interface WatchHistory {
  id: string
  user_id: string
  channel_id: string
  duration_minutes?: number
  last_watched?: string
  created?: string
  updated?: string
  expand?: {
    channel_id?: Channel
  }
}

export interface User {
  id: string
  email: string
  name?: string
  avatar?: string
  created?: string
  updated?: string
}
