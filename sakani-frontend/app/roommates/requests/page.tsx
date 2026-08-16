'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { ArrowLeft, Check, X as XIcon, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Navbar from '@/app/dashboard/components/Navbar'
import api from '@/lib/axios'
import { RoommateRequest, PaginatedResponse } from '@/lib/types'
import { toast } from 'sonner'

export default function RoommateRequestsPage() {
  const [tab, setTab] = useState<'received' | 'sent'>('received')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery<PaginatedResponse<RoommateRequest>>({
    queryKey: ['roommate-requests', tab],
    queryFn: async () => {
      const res = await api.get(`/roommates/requests/${tab}/`)
      return res.data
    },
  })

  const handleRespond = async (id: number, status: 'accepted' | 'rejected') => {
    try {
      await api.patch(`/roommates/requests/${id}/respond/`, { status })
      toast.success(status === 'accepted' ? 'Demande acceptée' : 'Demande refusée')
      queryClient.invalidateQueries({ queryKey: ['roommate-requests', 'received'] })
    } catch {
      toast.error('Erreur lors de la mise à jour de la demande')
    }
  }

  const requests = data?.results || []

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/roommates">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mes demandes</h1>
            <p className="text-gray-400 text-sm">Gérez vos demandes de colocation</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-gray-100 w-fit">
          <button
            onClick={() => setTab('received')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'received'
                ? 'bg-[#10B981] text-white'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            Reçues
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'sent'
                ? 'bg-[#10B981] text-white'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            Envoyées
          </button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <Card className="border-none shadow-sm rounded-2xl">
            <CardContent className="py-16 text-center">
              <p className="text-gray-400">
                {tab === 'received'
                  ? "Vous n'avez reçu aucune demande pour l'instant"
                  : "Vous n'avez envoyé aucune demande pour l'instant"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <Card key={req.id} className="border-none shadow-sm rounded-2xl">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{req.post_title}</p>
                      {tab === 'received' && (
                        <p className="text-sm text-gray-500 mt-0.5">
                          De {req.sender.first_name} {req.sender.last_name}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  {req.message && (
                    <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                      {req.message}
                    </p>
                  )}

                  <p className="text-xs text-gray-400">
                    {new Date(req.created_at).toLocaleDateString('fr-FR')}
                  </p>

                  {tab === 'received' && req.status === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <Button
                        onClick={() => handleRespond(req.id, 'accepted')}
                        className="flex-1 bg-[#10B981] hover:bg-[#059669] text-white gap-2 rounded-xl"
                      >
                        <Check className="w-4 h-4" />
                        Accepter
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleRespond(req.id, 'rejected')}
                        className="flex-1 border-red-200 text-red-500 hover:bg-red-50 gap-2 rounded-xl"
                      >
                        <XIcon className="w-4 h-4" />
                        Refuser
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'accepted') {
    return (
      <Badge className="bg-emerald-50 text-[#10B981] border-0 gap-1">
        <Check className="w-3 h-3" />
        Acceptée
      </Badge>
    )
  }
  if (status === 'rejected') {
    return (
      <Badge className="bg-red-50 text-red-500 border-0 gap-1">
        <XIcon className="w-3 h-3" />
        Refusée
      </Badge>
    )
  }
  return (
    <Badge className="bg-amber-50 text-amber-600 border-0 gap-1">
      <Clock className="w-3 h-3" />
      En attente
    </Badge>
  )
}