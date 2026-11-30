import pb from '@/lib/pocketbase/client'
import type { Category, Channel, Program, Favorite, WatchHistory } from '@/types/tv'

export async function getCategories(): Promise<Category[]> {
  try {
    const records = await pb.collection('categories').getFullList<Category>({
      sort: 'order',
    })
    return records
  } catch (err) {
    console.error('Erro ao buscar categorias:', err)
    return []
  }
}

export async function getChannels(filter?: string, sort = 'number'): Promise<Channel[]> {
  try {
    const records = await pb.collection('channels').getFullList<Channel>({
      filter: filter || '',
      sort: sort,
      expand: 'category_id',
    })
    return records
  } catch (err) {
    console.error('Erro ao buscar canais:', err)
    return []
  }
}

export async function getChannelBySlug(slug: string): Promise<Channel | null> {
  try {
    const record = await pb.collection('channels').getFirstListItem<Channel>(`slug = "${slug}"`, {
      expand: 'category_id',
    })
    return record
  } catch (err) {
    console.error(`Erro ao buscar canal slug=${slug}:`, err)
    return null
  }
}

export async function getProgramsForChannel(channelId: string): Promise<Program[]> {
  try {
    const records = await pb.collection('programs').getFullList<Program>({
      filter: `channel_id = "${channelId}"`,
      sort: 'start_time',
      expand: 'channel_id',
    })
    return records
  } catch (err) {
    console.error(`Erro ao buscar programas do canal ${channelId}:`, err)
    return []
  }
}

export async function getAllPrograms(): Promise<Program[]> {
  try {
    const records = await pb.collection('programs').getFullList<Program>({
      sort: 'start_time',
      expand: 'channel_id',
    })
    return records
  } catch (err) {
    console.error('Erro ao buscar todos os programas:', err)
    return []
  }
}

export async function getFavorites(userId: string): Promise<Favorite[]> {
  if (!userId) return []
  try {
    const records = await pb.collection('favorites').getFullList<Favorite>({
      filter: `user_id = "${userId}"`,
      sort: '-created',
      expand: 'channel_id,channel_id.category_id',
    })
    return records
  } catch (err) {
    console.error('Erro ao buscar favoritos:', err)
    return []
  }
}

export async function addFavorite(userId: string, channelId: string): Promise<Favorite | null> {
  try {
    const record = await pb.collection('favorites').create<Favorite>({
      user_id: userId,
      channel_id: channelId,
    })
    return record
  } catch (err) {
    console.error('Erro ao adicionar favorito:', err)
    return null
  }
}

export async function removeFavorite(favoriteId: string): Promise<boolean> {
  try {
    await pb.collection('favorites').delete(favoriteId)
    return true
  } catch (err) {
    console.error('Erro ao remover favorito:', err)
    return false
  }
}

export async function getWatchHistory(userId: string): Promise<WatchHistory[]> {
  if (!userId) return []
  try {
    const records = await pb.collection('watch_history').getFullList<WatchHistory>({
      filter: `user_id = "${userId}"`,
      sort: '-created',
      expand: 'channel_id,channel_id.category_id',
    })
    return records
  } catch (err) {
    console.error('Erro ao buscar historico:', err)
    return []
  }
}

export async function recordWatchHistory(
  userId: string,
  channelId: string,
  durationMinutes = 5,
): Promise<WatchHistory | null> {
  if (!userId || !channelId) return null
  try {
    // Check if channel was already in history to update or create
    const existing = await pb.collection('watch_history').getList<WatchHistory>(1, 1, {
      filter: `user_id = "${userId}" && channel_id = "${channelId}"`,
      sort: '-created',
    })

    const now = new Date().toISOString()
    if (existing.items.length > 0) {
      const item = existing.items[0]
      const updated = await pb.collection('watch_history').update<WatchHistory>(item.id, {
        duration_minutes: (item.duration_minutes || 0) + durationMinutes,
        last_watched: now,
      })
      return updated
    }

    const created = await pb.collection('watch_history').create<WatchHistory>({
      user_id: userId,
      channel_id: channelId,
      duration_minutes: durationMinutes,
      last_watched: now,
    })
    return created
  } catch (err) {
    console.error('Erro ao registrar histórico de reprodução:', err)
    return null
  }
}

export async function clearWatchHistory(userId: string): Promise<boolean> {
  if (!userId) return false
  try {
    const records = await pb.collection('watch_history').getFullList({
      filter: `user_id = "${userId}"`,
    })
    for (const rec of records) {
      await pb.collection('watch_history').delete(rec.id)
    }
    return true
  } catch (err) {
    console.error('Erro ao limpar histórico:', err)
    return false
  }
}
