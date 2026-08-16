'use client'

import { useState } from 'react'
import { Flag, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import api from '@/lib/axios'
import { toast } from 'sonner'

const REASONS = [
  { value: 'spam', label: 'Spam ou publicité' },
  { value: 'inappropriate', label: 'Contenu inapproprié' },
  { value: 'scam', label: 'Arnaque suspectée' },
  { value: 'fake', label: 'Fausse annonce' },
  { value: 'harassment', label: 'Harcèlement' },
  { value: 'other', label: 'Autre' },
]

interface ReportButtonProps {
  targetType: 'housing' | 'roommate_post'
  targetId: number
}

export default function ReportButton({ targetType, targetId }: ReportButtonProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [reported, setReported] = useState(false)

  const handleSubmit = async () => {
    if (!reason) {
      toast.error('Merci de sélectionner une raison')
      return
    }

    setLoading(true)
    try {
      const payload: Record<string, any> = {
        reason,
        description,
      }
      if (targetType === 'housing') {
        payload.reported_housing = targetId
      } else {
        payload.reported_roommate_post = targetId
      }

      await api.post('/reports/', payload)
      toast.success('Signalement envoyé, merci pour votre vigilance')
      setReported(true)
      setOpen(false)
    } catch (err: any) {
      const errorMsg = err?.response?.data?.non_field_errors?.[0] || 'Erreur lors de l\'envoi du signalement'
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  if (reported) {
    return (
      <p className="text-xs text-gray-400 text-center">
        ✓ Signalement envoyé
      </p>
    )
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors mx-auto"
      >
        <Flag className="w-3.5 h-3.5" />
        Signaler
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Signaler ce contenu</h3>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <Label>Raison</Label>
              <Select onValueChange={setReason}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue placeholder="Sélectionner une raison" />
                </SelectTrigger>
                <SelectContent>
                  {REASONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Description (optionnel)</Label>
              <textarea
                placeholder="Donnez plus de détails si nécessaire..."
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl"
                disabled={loading}
              >
                {loading ? 'Envoi...' : 'Signaler'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}