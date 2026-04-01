'use client'

import { useEffect, useRef, useState } from 'react'

// eslint-disable-next-line @typescript-eslint/no-namespace
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'gmp-map': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        center?: string
        zoom?: string | number
        'map-id'?: string
      }
      'gmpx-place-picker': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        placeholder?: string
      }
      'gmp-advanced-marker': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>
    }
  }
}

type Tab = 'map' | 'street'

export function PropertySearch() {
  const [tab, setTab] = useState<Tab>('map')
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedAddress, setSelectedAddress] = useState('')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pickerRef = useRef<any>(null)
  const streetViewRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const panoramaRef = useRef<any>(null)

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'module'
    script.src = 'https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.11/index.min.js'
    document.head.appendChild(script)

    const loader = document.createElement('gmpx-api-loader')
    loader.setAttribute('key', apiKey)
    loader.setAttribute('solution-channel', 'GMP_GE_mapsandplacesautocomplete_v2')
    document.body.prepend(loader)

    async function init() {
      await customElements.whenDefined('gmp-map')

      const map = mapRef.current
      const marker = markerRef.current
      const picker = pickerRef.current
      if (!map || !marker || !picker) return

      map.innerMap?.setOptions({ mapTypeControl: true })

      picker.addEventListener('gmpx-placechange', () => {
        const place = picker.value
        if (!place?.location) return

        const lat = typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat
        const lng = typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng

        if (place.viewport) {
          map.innerMap?.fitBounds(place.viewport)
        } else {
          map.center = place.location
          map.zoom = 17
        }

        marker.position = place.location
        setSelectedLocation({ lat, lng })
        setSelectedAddress(place.formattedAddress ?? place.displayName ?? '')
      })
    }

    init()

    return () => {
      if (document.head.contains(script)) document.head.removeChild(script)
      if (document.body.contains(loader)) document.body.removeChild(loader)
    }
  }, [apiKey])

  // Init or update Street View panorama when switching to the street tab
  useEffect(() => {
    if (tab !== 'street' || !selectedLocation || !streetViewRef.current) return

    // Wait for google to be available
    const tryInit = setInterval(() => {
      if (typeof window === 'undefined' || !window.google?.maps) return
      clearInterval(tryInit)

      if (panoramaRef.current) {
        panoramaRef.current.setPosition(selectedLocation)
      } else {
        panoramaRef.current = new window.google.maps.StreetViewPanorama(
          streetViewRef.current!,
          {
            position: selectedLocation,
            pov: { heading: 0, pitch: 0 },
            zoom: 1,
            addressControl: true,
            fullscreenControl: true,
            motionTracking: false,
          }
        )
      }
    }, 200)

    return () => clearInterval(tryInit)
  }, [tab, selectedLocation])

  return (
    <div className="p-6 space-y-4">
      {/* Search bar */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Search property address</label>
        <gmpx-place-picker
          ref={pickerRef}
          placeholder="Enter an address..."
          style={{ width: '100%' }}
        />
        {selectedAddress && (
          <p className="mt-2 text-sm text-gray-500 truncate">{selectedAddress}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setTab('map')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === 'map'
                ? 'border-brand text-brand'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            Map
          </button>
          <button
            onClick={() => setTab('street')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === 'street'
                ? 'border-brand text-brand'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            Street View
          </button>
        </div>

        {/* Map tab */}
        <div style={{ display: tab === 'map' ? 'block' : 'none' }}>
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

        {/* Street View tab */}
        <div style={{ display: tab === 'street' ? 'block' : 'none', height: '480px' }}>
          {!selectedLocation ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <p className="text-sm font-medium text-gray-500">Search for an address to see Street View</p>
            </div>
          ) : (
            <div ref={streetViewRef} style={{ height: '480px', width: '100%' }} />
          )}
        </div>
      </div>
    </div>
  )
}
