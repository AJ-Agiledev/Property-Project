'use client'

import { useEffect, useRef } from 'react'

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

export function PropertySearch() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pickerRef = useRef<any>(null)
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

  useEffect(() => {
    // Load the Extended Component Library as a module script
    const script = document.createElement('script')
    script.type = 'module'
    script.src = 'https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.11/index.min.js'
    document.head.appendChild(script)

    // Inject gmpx-api-loader (can't use JSX — 'key' is reserved in React)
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

      map.innerMap?.setOptions({ mapTypeControl: false })

      picker.addEventListener('gmpx-placechange', () => {
        const place = picker.value
        if (!place?.location) return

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

    return () => {
      if (document.head.contains(script)) document.head.removeChild(script)
      if (document.body.contains(loader)) document.body.removeChild(loader)
    }
  }, [apiKey])

  return (
    <div className="h-full w-full">
      <gmp-map
        ref={mapRef}
        center="-25.2744,133.7751"
        zoom="4"
        map-id="DEMO_MAP_ID"
        style={{ height: '100%', width: '100%' }}
      >
        <div slot="control-block-start-inline-start" style={{ padding: '20px' }}>
          <gmpx-place-picker
            ref={pickerRef}
            placeholder="Search for a property address"
          />
        </div>
        <gmp-advanced-marker ref={markerRef} />
      </gmp-map>
    </div>
  )
}
