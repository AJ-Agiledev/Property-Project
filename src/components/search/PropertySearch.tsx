'use client'

import { useCallback, useRef, useState } from 'react'
import {
  GoogleMap,
  useJsApiLoader,
  Autocomplete,
  Marker,
  InfoWindow,
} from '@react-google-maps/api'

const libraries: ('places')[] = ['places']

const defaultCenter = { lat: -25.2744, lng: 133.7751 }

export function PropertySearch() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ''

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries,
  })

  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [marker, setMarker] = useState<{ lat: number; lng: number } | null>(null)
  const [address, setAddress] = useState('')
  const [showInfo, setShowInfo] = useState(false)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance)
  }, [])

  function onPlaceChanged() {
    const place = autocompleteRef.current?.getPlace()
    if (!place?.geometry?.location) return

    const lat = place.geometry.location.lat()
    const lng = place.geometry.location.lng()
    setMarker({ lat, lng })
    setAddress(place.formatted_address ?? '')
    setShowInfo(true)
    map?.panTo({ lat, lng })
    map?.setZoom(16)
  }

  if (!apiKey) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <div className="text-center px-6">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <p className="font-medium text-gray-700">Google Maps API key not configured</p>
          <p className="text-sm text-gray-500 mt-1">Add <code className="bg-gray-100 px-1 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to your .env.local</p>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <p className="text-red-600 font-medium">Failed to load Google Maps. Check your API key.</p>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <div className="animate-pulse text-gray-500">Loading map...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 bg-white border-b border-gray-200">
        <Autocomplete
          onLoad={ac => { autocompleteRef.current = ac }}
          onPlaceChanged={onPlaceChanged}
        >
          <input
            type="text"
            placeholder="Search a property address..."
            className="w-full max-w-xl rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm"
          />
        </Autocomplete>
      </div>

      <div className="flex-1">
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={defaultCenter}
          zoom={4}
          onLoad={onMapLoad}
          options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
        >
          {marker && (
            <>
              <Marker position={marker} onClick={() => setShowInfo(true)} />
              {showInfo && (
                <InfoWindow position={marker} onCloseClick={() => setShowInfo(false)}>
                  <p className="text-sm font-medium text-gray-800 max-w-xs">{address}</p>
                </InfoWindow>
              )}
            </>
          )}
        </GoogleMap>
      </div>
    </div>
  )
}
