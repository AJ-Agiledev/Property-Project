'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

// eslint-disable-next-line @typescript-eslint/no-namespace
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'gmpx-place-picker': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        placeholder?: string
      }
      'gmp-map': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        center?: string
        zoom?: string | number
        'map-id'?: string
      }
      'gmp-advanced-marker': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
    }
  }
}

type MapTab = 'map' | 'street'

export function AddPropertyForm({ userId }: { userId: string }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const pickerRef = useRef<any>(null) // eslint-disable-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null) // eslint-disable-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null) // eslint-disable-line @typescript-eslint/no-explicit-any
  const streetViewRef = useRef<HTMLDivElement>(null)
  const panoramaRef = useRef<any>(null) // eslint-disable-line @typescript-eslint/no-explicit-any

  const [mapTab, setMapTab] = useState<MapTab>('map')
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)

  const [form, setForm] = useState({
    address: '',
    property_type: 'house' as const,
    bedrooms: '',
    bathrooms: '',
    car_spaces: '',
    land_size: '',
    floor_area: '',
    purchase_price: '',
    purchase_date: '',
    notes: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<typeof form>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

  // Load Extended Component Library + API
  useEffect(() => {
    const existing = document.querySelector('script[data-gcl]')
    if (!existing) {
      const script = document.createElement('script')
      script.type = 'module'
      script.setAttribute('data-gcl', '1')
      script.src = 'https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.11/index.min.js'
      document.head.appendChild(script)
    }

    const existingLoader = document.querySelector('gmpx-api-loader')
    if (!existingLoader) {
      const loader = document.createElement('gmpx-api-loader')
      loader.setAttribute('key', apiKey)
      loader.setAttribute('solution-channel', 'GMP_GE_mapsandplacesautocomplete_v2')
      document.body.prepend(loader)
    }

    async function init() {
      await customElements.whenDefined('gmp-map')
      const picker = pickerRef.current
      const map = mapRef.current
      const marker = markerRef.current
      if (!picker || !map || !marker) return

      map.innerMap?.setOptions({ mapTypeControl: false, streetViewControl: false, fullscreenControl: false, zoomControl: true })

      picker.addEventListener('gmpx-placechange', () => {
        const place = picker.value
        if (!place?.location) return

        const lat = typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat
        const lng = typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng

        setForm(f => ({ ...f, address: place.formattedAddress ?? place.displayName ?? '' }))
        setErrors(e => ({ ...e, address: undefined }))
        setSelectedLocation({ lat, lng })

        if (place.viewport) {
          map.innerMap?.fitBounds(place.viewport)
        } else {
          map.center = place.location
          map.zoom = 17
        }
        marker.position = place.location
      })
    }

    init()
  }, [apiKey])

  // Street View
  useEffect(() => {
    if (mapTab !== 'street' || !selectedLocation || !streetViewRef.current) return

    const tryInit = setInterval(() => {
      if (!window.google?.maps) return
      clearInterval(tryInit)

      if (panoramaRef.current) {
        panoramaRef.current.setPosition(selectedLocation)
      } else {
        panoramaRef.current = new window.google.maps.StreetViewPanorama(streetViewRef.current!, {
          position: selectedLocation,
          pov: { heading: 0, pitch: 0 },
          zoom: 1,
          addressControl: false,
          fullscreenControl: false,
          motionTracking: false,
        })
      }
    }, 200)

    return () => clearInterval(tryInit)
  }, [mapTab, selectedLocation])

  function set(field: keyof typeof form, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: undefined }))
  }

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  function validate() {
    const errs: Partial<typeof form> = {}
    if (!form.address.trim()) errs.address = 'Address is required.'
    return errs
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSubmitting(true)
    setServerError('')
    const supabase = createClient()

    let image_url: string | null = null

    if (imageFile) {
      const ext = imageFile.name.split('.').pop()
      const path = `${userId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('property-images')
        .upload(path, imageFile, { upsert: true })

      if (uploadError) {
        setServerError(`Image upload failed: ${uploadError.message}`)
        setSubmitting(false)
        return
      }
      const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(path)
      image_url = urlData.publicUrl
    }

    const { error } = await supabase.from('properties').insert([{
      user_id: userId,
      address: form.address.trim(),
      property_type: form.property_type,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
      car_spaces: form.car_spaces ? Number(form.car_spaces) : null,
      land_size: form.land_size ? Number(form.land_size) : null,
      floor_area: form.floor_area ? Number(form.floor_area) : null,
      purchase_price: form.purchase_price ? Number(form.purchase_price) : null,
      purchase_date: form.purchase_date || null,
      notes: form.notes.trim() || null,
      image_url,
    }])

    if (error) {
      setServerError(error.message)
      setSubmitting(false)
      return
    }

    router.push('/dashboard/portfolio')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* LEFT — form fields */}
        <div className="space-y-5">
          {/* Address with typeahead */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Address *</label>
            <gmpx-place-picker
              ref={pickerRef}
              placeholder="Start typing an address..."
              style={{ width: '100%' }}
            />
            {form.address && (
              <p className="text-xs text-gray-500 mt-0.5 truncate">{form.address}</p>
            )}
            {errors.address && (
              <p className="text-xs text-red-600 mt-0.5">{errors.address}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Property Type *</label>
            <select
              value={form.property_type}
              onChange={e => set('property_type', e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="townhouse">Townhouse</option>
              <option value="land">Land</option>
              <option value="commercial">Commercial</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Input label="Bedrooms" type="number" min={0} value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} placeholder="0" />
            <Input label="Bathrooms" type="number" min={0} value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} placeholder="0" />
            <Input label="Car Spaces" type="number" min={0} value={form.car_spaces} onChange={e => set('car_spaces', e.target.value)} placeholder="0" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Land Size (m²)" type="number" min={0} value={form.land_size} onChange={e => set('land_size', e.target.value)} placeholder="0" />
            <Input label="Floor Area (m²)" type="number" min={0} value={form.floor_area} onChange={e => set('floor_area', e.target.value)} placeholder="0" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Purchase Price ($)" type="number" min={0} value={form.purchase_price} onChange={e => set('purchase_price', e.target.value)} placeholder="0" />
            <Input label="Purchase Date" type="date" value={form.purchase_date} onChange={e => set('purchase_date', e.target.value)} />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={3}
              placeholder="Any additional notes..."
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>

          {/* Upload image */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">Property Image</label>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
            {preview ? (
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-gray-200">
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setPreview(null); setImageFile(null); if (fileRef.current) fileRef.current.value = '' }}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white hover:bg-black/70"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center w-full aspect-video rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-brand hover:text-brand transition-colors"
              >
                <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm">Click to upload image</span>
              </button>
            )}
          </div>

          {serverError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{serverError}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={submitting} size="lg">Add Property</Button>
            <Button type="button" variant="secondary" size="lg" onClick={() => router.push('/dashboard/portfolio')}>
              Cancel
            </Button>
          </div>
        </div>

        {/* RIGHT — map + street view */}
        <div className="flex flex-col gap-0 rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 bg-white">
            <button
              type="button"
              onClick={() => setMapTab('map')}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                mapTab === 'map' ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Map
            </button>
            <button
              type="button"
              onClick={() => setMapTab('street')}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                mapTab === 'street' ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              Street View
            </button>
          </div>

          {/* Map */}
          <div style={{ display: mapTab === 'map' ? 'block' : 'none' }}>
            <gmp-map
              ref={mapRef}
              center="-25.2744,133.7751"
              zoom="4"
              map-id="DEMO_MAP_ID"
              style={{ height: '480px', width: '100%' }}
            >
              <gmp-advanced-marker ref={markerRef} />
            </gmp-map>
          </div>

          {/* Street View */}
          <div style={{ display: mapTab === 'street' ? 'block' : 'none', height: '480px' }}>
            {!selectedLocation ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 bg-gray-50">
                <svg className="w-10 h-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <p className="text-sm text-gray-400">Search an address to see Street View</p>
              </div>
            ) : (
              <div ref={streetViewRef} style={{ height: '480px', width: '100%' }} />
            )}
          </div>
        </div>

      </div>
    </form>
  )
}
