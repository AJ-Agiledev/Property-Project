'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Property } from '@/lib/types'

const typeLabels: Record<Property['property_type'], string> = {
  house: 'House',
  apartment: 'Apartment',
  townhouse: 'Townhouse',
  land: 'Land',
  commercial: 'Commercial',
}

const typeColors: Record<Property['property_type'], string> = {
  house: 'bg-blue-100 text-blue-700',
  apartment: 'bg-purple-100 text-purple-700',
  townhouse: 'bg-green-100 text-green-700',
  land: 'bg-yellow-100 text-yellow-700',
  commercial: 'bg-orange-100 text-orange-700',
}

export function PropertyCard({ property }: { property: Property }) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('properties').delete().eq('id', property.id)
    router.refresh()
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        <div className="aspect-video bg-gray-100 relative">
          {property.image_url ? (
            <img
              src={property.image_url}
              alt={property.address}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
              </svg>
            </div>
          )}
          <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-semibold ${typeColors[property.property_type]}`}>
            {typeLabels[property.property_type]}
          </span>
          <button
            onClick={() => setShowModal(true)}
            disabled={deleting}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm text-gray-500 hover:text-red-600 hover:bg-white transition-colors shadow-sm"
            aria-label="Delete property"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          <p className="font-semibold text-gray-900 text-sm leading-snug mb-3">{property.address}</p>

          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
            {property.bedrooms != null && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" d="M3 9v9m0-5h18m0-4v9M7 9V7a2 2 0 014 0v2m2 0V7a2 2 0 014 0v2" />
                </svg>
                {property.bedrooms}
              </span>
            )}
            {property.bathrooms != null && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" d="M4 12h16v3a5 5 0 01-5 5H9a5 5 0 01-5-5v-3zm0 0V7a2 2 0 012-2h1a2 2 0 012 2v1" />
                </svg>
                {property.bathrooms}
              </span>
            )}
            {property.car_spaces != null && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="2" y="8" width="20" height="12" rx="2" /><path strokeLinecap="round" d="M6 8V6a4 4 0 018 0v2" />
                </svg>
                {property.car_spaces}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-gray-400 mb-3">
            {property.land_size != null && <span>{property.land_size.toLocaleString()} m² land</span>}
            {property.floor_area != null && <span>{property.floor_area.toLocaleString()} m² floor</span>}
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-base font-bold text-gray-900">{formatCurrency(property.purchase_price)}</p>
              {property.purchase_date && (
                <p className="text-xs text-gray-400">{formatDate(property.purchase_date)}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={showModal}
        title="Delete property?"
        description="This action cannot be undone. The property and its image will be permanently removed."
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowModal(false)}
      />
    </>
  )
}
