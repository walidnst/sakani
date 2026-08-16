'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import api from '@/lib/axios'
import { toast } from 'sonner'

interface FavoriteButtonProps {
  targetType: 'housing' | 'roommate_post'
  targetId: number
  initialFavorited: boolean
  size?: 'sm' | 'md'
  onToggle?: (favorited: boolean) => void
}

export default function FavoriteButton({ targetType, targetId, initialFavorited, size = 'md', onToggle }: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading] = useState(false)

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (loading) return
    setLoading(true)

    const previousState = favorited
    setFavorited(!favorited)

    try {
      const payload = targetType === 'housing'
        ? { housing: targetId }
        : { roommate_post: targetId }

      const res = await api.post('/favorites/toggle/', payload)
      setFavorited(res.data.favorited)
      onToggle?.(res.data.favorited)
    } catch {
      setFavorited(previousState)
      toast.error('Erreur lors de la mise à jour des favoris')
    } finally {
      setLoading(false)
    }
  }

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'
  const buttonSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10'

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`${buttonSize} flex items-center justify-center rounded-full bg-white/90 backdrop-blur shadow-sm hover:scale-110 transition-transform`}
    >
      <Heart
        className={`${iconSize} transition-colors ${
          favorited ? 'fill-red-500 text-red-500' : 'text-gray-400'
        }`}
      />
    </button>
  )
}