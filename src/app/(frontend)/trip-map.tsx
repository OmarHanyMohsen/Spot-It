'use client'

import type { LayerGroup, Map as LeafletMap, Marker } from 'leaflet'
import { useEffect, useRef, useState } from 'react'

export type MapStop = {
  name: string
  time: string
  arabic: string
  lat?: number
  lng?: number
}

export default function TripMap({
  stops,
  selectedIndex,
  zoom,
  onSelect,
  center,
  language,
}: {
  stops: MapStop[]
  selectedIndex: number
  zoom: number
  onSelect: (index: number) => void
  center: [number, number]
  language: 'en' | 'ar'
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const markerLayerRef = useRef<LayerGroup | null>(null)
  const markers = useRef(new Map<number, Marker>())
  const onSelectRef = useRef(onSelect)
  const previousZoom = useRef(zoom)
  const previousSelection = useRef(selectedIndex)
  const [ready, setReady] = useState(false)
  const [tilesFailed, setTilesFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    let cancelled = false
    let resize: ResizeObserver | undefined
    void import('leaflet').then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return
      const map = L.map(containerRef.current, { scrollWheelZoom: false, zoomControl: false, minZoom: 3, maxZoom: 19 }).setView([30.0444, 31.2357], 12)
      mapRef.current = map
      markerLayerRef.current = L.layerGroup().addTo(map)
      resize = new ResizeObserver(() => map.invalidateSize({ pan: false }))
      resize.observe(containerRef.current)
      setReady(true)
    }).catch(() => { if (!cancelled) setTilesFailed(true) })

    return () => {
      cancelled = true
      resize?.disconnect()
      mapRef.current?.remove()
      mapRef.current = null
      markerLayerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!ready || !map) return
    let cancelled = false
    let dispose: (() => void) | undefined
    let loaded = false
    let failures = 0
    setTilesFailed(false)
    const timer = window.setTimeout(() => { if (!loaded) setTilesFailed(true) }, 8000)
    void import('leaflet').then((L) => {
      if (cancelled) return
      const tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> — HERE, Garmin, USGS, and contributors',
        maxNativeZoom: 17,
        maxZoom: 19,
      })
      tiles.on('tileload', () => { loaded = true; setTilesFailed(false); window.clearTimeout(timer) })
      tiles.on('tileerror', () => { if (++failures >= 3 && !loaded) setTilesFailed(true) })
      tiles.addTo(map)
      dispose = () => tiles.remove()
    }).catch(() => { if (!cancelled) setTilesFailed(true) })
    return () => { cancelled = true; window.clearTimeout(timer); dispose?.() }
  }, [ready, retry])

  useEffect(() => {
    if (!ready || !mapRef.current || !markerLayerRef.current) return
    const map = mapRef.current
    const layer = markerLayerRef.current
    let cancelled = false
    layer.clearLayers()
    markers.current.clear()

    void import('leaflet').then((L) => {
      if (cancelled) return
      const points: [number, number][] = []
      stops.forEach((stop, index) => {
        if (stop.lat == null || stop.lng == null) return
        points.push([stop.lat, stop.lng])
        const name = language === 'ar' ? stop.arabic : stop.name
        const icon = L.divIcon({
          className: 'spot-map-marker-shell',
          html: `<span class="spot-map-marker"><b>${index + 1}</b></span>`,
          iconAnchor: [22, 38],
          iconSize: [44, 44],
        })
        const popup = document.createElement('div')
        popup.dir = language === 'ar' ? 'rtl' : 'ltr'
        const title = document.createElement('strong')
        title.textContent = `${index + 1}. ${name}`
        popup.append(title, document.createElement('br'), document.createTextNode(stop.time))
        const marker = L.marker([stop.lat, stop.lng], { icon, title: name, alt: name })
          .bindPopup(popup)
          .on('click', () => onSelectRef.current(index))
          .addTo(layer)
        marker.getElement()?.setAttribute('aria-label', name)
        markers.current.set(index, marker)
        marker.getElement()?.firstElementChild?.classList.toggle('spot-map-marker--active', previousSelection.current === index)
      })

      if (points.length) {
        map.fitBounds(L.latLngBounds(points), {
          padding: [32, 46],
          maxZoom: 15,
          animate: false,
        })
      } else map.setView(center, 12, { animate: false })
    })
    return () => { cancelled = true }
  }, [ready, stops, center, language])

  useEffect(() => {
    const delta = zoom - previousZoom.current
    if (delta && mapRef.current) mapRef.current.setZoom(mapRef.current.getZoom() + delta, { animate: false })
    previousZoom.current = zoom
  }, [zoom])

  useEffect(() => {
    if (selectedIndex !== previousSelection.current) {
      const marker = markers.current.get(selectedIndex)
      if (marker && !marker.isPopupOpen()) marker.openPopup()
    }
    previousSelection.current = selectedIndex
    markers.current.forEach((marker, index) => marker.getElement()?.firstElementChild?.classList.toggle('spot-map-marker--active', index === selectedIndex))
  }, [selectedIndex])

  return (
    <div className="map-canvas">
      <div className="trip-leaflet-map" ref={containerRef} />
      {tilesFailed && (
        <div role="status" className="map-fallback">
          <p>{language === 'ar' ? 'الخريطة الأساسية غير متاحة الآن. لا تزال المحطات في قائمة المسار.' : 'The basemap is unavailable. Your stops are still listed in the route.'}</p>
          <div className="flex flex-wrap gap-2">
            {ready && <button className="outline-button" type="button" onClick={() => setRetry((value) => value + 1)}>{language === 'ar' ? 'إعادة المحاولة' : 'Retry tiles'}</button>}
            <a className="outline-button" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/#map=13/${center[0]}/${center[1]}`}>{language === 'ar' ? 'افتح OpenStreetMap' : 'Open OpenStreetMap'}</a>
          </div>
        </div>
      )}
    </div>
  )
}
